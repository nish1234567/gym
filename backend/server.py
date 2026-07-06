"""Iron Fit — Gym Management System backend.

Roles: owner (full access including user management), receptionist (all ops).
Stack: FastAPI + MongoDB.
"""
from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

import os
import io
import csv
import uuid
import logging
import base64
from datetime import datetime, timezone, timedelta, date
from typing import List, Optional, Literal

import bcrypt
import jwt
import qrcode
from PIL import Image
from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, Response, UploadFile, File
from fastapi.responses import Response as FastResponse, FileResponse
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, ConfigDict, EmailStr

# ============ Config ============
MONGO_URL = os.environ["MONGO_URL"]
DB_NAME = os.environ["DB_NAME"]
JWT_SECRET = os.environ.get("JWT_SECRET", "change-me")
JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_MINUTES = 60 * 12

client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

MEDIA_DIR = ROOT_DIR / "uploads"
MEDIA_DIR.mkdir(parents=True, exist_ok=True)

app = FastAPI(title="Iron Fit Gym Management API")
api = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
log = logging.getLogger("ironfit")


# ============ Utils ============

def hash_pw(pw: str) -> str:
    return bcrypt.hashpw(pw.encode(), bcrypt.gensalt()).decode()


def verify_pw(pw: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(pw.encode(), hashed.encode())
    except Exception:
        return False


def make_token(user_id: str, role: str, email: str) -> str:
    payload = {
        "sub": user_id, "role": role, "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_MINUTES),
        "iat": datetime.now(timezone.utc), "type": "access",
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


async def get_current_user(request: Request) -> dict:
    auth = request.headers.get("Authorization", "")
    token = auth[7:] if auth.startswith("Bearer ") else request.cookies.get("access_token")
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Session expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")
    user = await db.users.find_one({"id": payload["sub"]}, {"password_hash": 0, "_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User no longer exists")
    return user


async def require_owner(u: dict = Depends(get_current_user)) -> dict:
    if u.get("role") != "owner":
        raise HTTPException(status_code=403, detail="Owner access required")
    return u


def today_utc() -> date:
    return datetime.now(timezone.utc).date()


def clean(doc):
    if doc is None:
        return doc
    doc.pop("_id", None)
    return doc


def iso(d):
    if isinstance(d, datetime):
        return d.astimezone(timezone.utc).isoformat() if d.tzinfo else d.replace(tzinfo=timezone.utc).isoformat()
    return d


# ============ Models ============
Role = Literal["owner", "receptionist"]
DurationType = Literal["monthly", "quarterly", "halfyearly", "yearly"]


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class UserCreate(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)
    role: Role = "receptionist"


class Plan(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    duration_type: DurationType
    duration_days: int
    price: float
    active: bool = True


class MemberIn(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    phone: str = Field(min_length=6, max_length=25)
    emergency_contact: Optional[str] = None
    email: Optional[EmailStr] = None
    gender: Optional[Literal["male", "female", "other"]] = None
    dob: Optional[str] = None
    height_cm: Optional[float] = None
    weight_kg: Optional[float] = None
    goal: Optional[str] = None
    joining_date: str  # YYYY-MM-DD
    plan_id: str
    trainer_id: Optional[str] = None
    notes: Optional[str] = None


class MemberUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    emergency_contact: Optional[str] = None
    email: Optional[EmailStr] = None
    gender: Optional[str] = None
    dob: Optional[str] = None
    height_cm: Optional[float] = None
    weight_kg: Optional[float] = None
    goal: Optional[str] = None
    joining_date: Optional[str] = None
    expiry_date: Optional[str] = None
    plan_id: Optional[str] = None
    trainer_id: Optional[str] = None
    notes: Optional[str] = None


class Trainer(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    phone: Optional[str] = None
    email: Optional[EmailStr] = None
    speciality: Optional[str] = None
    joined_at: Optional[str] = None
    active: bool = True


class AttendanceIn(BaseModel):
    member_id: str


class QRCheckIn(BaseModel):
    code: str  # scanned QR content


class PaymentIn(BaseModel):
    member_id: str
    plan_id: str
    amount: float
    method: Literal["cash", "card", "upi", "bank", "other"] = "cash"
    notes: Optional[str] = None


# ============ Auth routes ============

@api.post("/auth/login")
async def login(payload: LoginIn, response: Response):
    email = payload.email.lower()
    u = await db.users.find_one({"email": email})
    if not u or not verify_pw(payload.password, u["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    tok = make_token(u["id"], u["role"], u["email"])
    response.set_cookie("access_token", tok, httponly=True, secure=False, samesite="lax",
                        max_age=ACCESS_TOKEN_MINUTES * 60, path="/")
    return {"token": tok, "user": {"id": u["id"], "email": u["email"], "name": u["name"], "role": u["role"]}}


@api.post("/auth/logout")
async def logout(response: Response, _: dict = Depends(get_current_user)):
    response.delete_cookie("access_token", path="/")
    return {"ok": True}


@api.get("/auth/me")
async def me(u: dict = Depends(get_current_user)):
    return u


# ============ Users (owner) ============

@api.get("/users")
async def list_users(_: dict = Depends(require_owner)):
    us = await db.users.find({}, {"password_hash": 0, "_id": 0}).sort("created_at", 1).to_list(200)
    return us


@api.post("/users", status_code=201)
async def create_user(payload: UserCreate, _: dict = Depends(require_owner)):
    email = payload.email.lower()
    if await db.users.find_one({"email": email}):
        raise HTTPException(status_code=409, detail="Email already exists")
    doc = {
        "id": str(uuid.uuid4()),
        "email": email,
        "password_hash": hash_pw(payload.password),
        "name": payload.name,
        "role": payload.role,
        "created_at": iso(datetime.now(timezone.utc)),
    }
    await db.users.insert_one(doc)
    doc.pop("password_hash")
    return clean(doc)


@api.delete("/users/{uid}")
async def delete_user(uid: str, current: dict = Depends(require_owner)):
    if uid == current["id"]:
        raise HTTPException(status_code=400, detail="Cannot delete yourself")
    res = await db.users.delete_one({"id": uid})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"ok": True}


# ============ Plans ============

@api.get("/plans")
async def list_plans(_: dict = Depends(get_current_user)):
    return await db.plans.find({}, {"_id": 0}).sort("duration_days", 1).to_list(100)


@api.post("/plans", status_code=201)
async def create_plan(payload: Plan, _: dict = Depends(get_current_user)):
    doc = payload.model_dump()
    doc["id"] = str(uuid.uuid4())
    await db.plans.insert_one(doc)
    return clean(doc)


@api.put("/plans/{pid}")
async def update_plan(pid: str, payload: Plan, _: dict = Depends(get_current_user)):
    data = payload.model_dump()
    data["id"] = pid
    res = await db.plans.update_one({"id": pid}, {"$set": data})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Plan not found")
    return clean(await db.plans.find_one({"id": pid}, {"_id": 0}))


@api.delete("/plans/{pid}")
async def delete_plan(pid: str, _: dict = Depends(require_owner)):
    if await db.members.count_documents({"plan_id": pid}) > 0:
        raise HTTPException(status_code=400, detail="Plan is in use by members. Deactivate instead.")
    res = await db.plans.delete_one({"id": pid})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Plan not found")
    return {"ok": True}


# ============ Trainers ============

@api.get("/trainers")
async def list_trainers(_: dict = Depends(get_current_user)):
    trainers = await db.trainers.find({}, {"_id": 0}).sort("name", 1).to_list(500)
    # attach assigned members count
    for t in trainers:
        t["assigned_count"] = await db.members.count_documents({"trainer_id": t["id"]})
    return trainers


@api.get("/trainers/{tid}/members")
async def trainer_members(tid: str, _: dict = Depends(get_current_user)):
    return await db.members.find({"trainer_id": tid}, {"_id": 0}).sort("name", 1).to_list(500)


@api.post("/trainers", status_code=201)
async def create_trainer(payload: Trainer, _: dict = Depends(get_current_user)):
    doc = payload.model_dump()
    doc["id"] = str(uuid.uuid4())
    await db.trainers.insert_one(doc)
    return clean(doc)


@api.put("/trainers/{tid}")
async def update_trainer(tid: str, payload: Trainer, _: dict = Depends(get_current_user)):
    data = payload.model_dump()
    data["id"] = tid
    res = await db.trainers.update_one({"id": tid}, {"$set": data})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Trainer not found")
    return clean(await db.trainers.find_one({"id": tid}, {"_id": 0}))


@api.delete("/trainers/{tid}")
async def delete_trainer(tid: str, _: dict = Depends(require_owner)):
    await db.members.update_many({"trainer_id": tid}, {"$set": {"trainer_id": None}})
    res = await db.trainers.delete_one({"id": tid})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Trainer not found")
    return {"ok": True}


# ============ Members ============

def _compute_expiry(joining_date_str: str, duration_days: int) -> str:
    d = datetime.fromisoformat(joining_date_str).date()
    return (d + timedelta(days=duration_days)).isoformat()


@api.get("/members")
async def list_members(
    q: Optional[str] = None,
    status: Optional[Literal["active", "expired", "expiring_soon"]] = None,
    _: dict = Depends(get_current_user),
):
    query = {}
    if q:
        query["$or"] = [
            {"name": {"$regex": q, "$options": "i"}},
            {"phone": {"$regex": q, "$options": "i"}},
            {"email": {"$regex": q, "$options": "i"}},
        ]
    today = today_utc().isoformat()
    upcoming = (today_utc() + timedelta(days=7)).isoformat()
    if status == "active":
        query["expiry_date"] = {"$gte": today}
    elif status == "expired":
        query["expiry_date"] = {"$lt": today}
    elif status == "expiring_soon":
        query["expiry_date"] = {"$gte": today, "$lte": upcoming}
    members = await db.members.find(query, {"_id": 0}).sort("created_at", -1).to_list(2000)
    return members


@api.get("/members/{mid}")
async def get_member(mid: str, _: dict = Depends(get_current_user)):
    m = await db.members.find_one({"id": mid}, {"_id": 0})
    if not m:
        raise HTTPException(status_code=404, detail="Member not found")
    return m


@api.post("/members", status_code=201)
async def create_member(payload: MemberIn, _: dict = Depends(get_current_user)):
    plan = await db.plans.find_one({"id": payload.plan_id}, {"_id": 0})
    if not plan:
        raise HTTPException(status_code=400, detail="Plan not found")
    trainer = None
    if payload.trainer_id:
        trainer = await db.trainers.find_one({"id": payload.trainer_id}, {"_id": 0})
    expiry = _compute_expiry(payload.joining_date, plan["duration_days"])
    doc = {
        **payload.model_dump(),
        "id": str(uuid.uuid4()),
        "expiry_date": expiry,
        "plan_name": plan["name"],
        "trainer_name": trainer["name"] if trainer else None,
        "created_at": iso(datetime.now(timezone.utc)),
    }
    await db.members.insert_one(doc)
    return clean(doc)


@api.put("/members/{mid}")
async def update_member(mid: str, payload: MemberUpdate, _: dict = Depends(get_current_user)):
    existing = await db.members.find_one({"id": mid}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Member not found")
    data = payload.model_dump(exclude_none=True)

    # Recompute expiry if plan or joining_date changes and expiry not explicitly set
    if ("plan_id" in data or "joining_date" in data) and "expiry_date" not in data:
        plan_id = data.get("plan_id", existing.get("plan_id"))
        joining = data.get("joining_date", existing.get("joining_date"))
        if plan_id and joining:
            plan = await db.plans.find_one({"id": plan_id}, {"_id": 0})
            if plan:
                data["expiry_date"] = _compute_expiry(joining, plan["duration_days"])
                data["plan_name"] = plan["name"]

    if "trainer_id" in data:
        if data["trainer_id"]:
            t = await db.trainers.find_one({"id": data["trainer_id"]}, {"_id": 0})
            data["trainer_name"] = t["name"] if t else None
        else:
            data["trainer_name"] = None

    await db.members.update_one({"id": mid}, {"$set": data})
    return clean(await db.members.find_one({"id": mid}, {"_id": 0}))


@api.delete("/members/{mid}")
async def delete_member(mid: str, _: dict = Depends(require_owner)):
    res = await db.members.delete_one({"id": mid})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Member not found")
    # Cascade — remove their attendance & payments? Keep payments for records, drop attendance.
    await db.attendance.delete_many({"member_id": mid})
    return {"ok": True}


# ============ Attendance ============

@api.post("/attendance", status_code=201)
async def check_in(payload: AttendanceIn, _: dict = Depends(get_current_user)):
    member = await db.members.find_one({"id": payload.member_id}, {"_id": 0})
    if not member:
        raise HTTPException(status_code=404, detail="Member not found")
    today = today_utc().isoformat()
    # dedupe: one check-in per member per day
    existing = await db.attendance.find_one({"member_id": payload.member_id, "date": today})
    if existing:
        raise HTTPException(status_code=409, detail=f"{member['name']} already checked in today")
    now = datetime.now(timezone.utc)
    doc = {
        "id": str(uuid.uuid4()),
        "member_id": payload.member_id,
        "member_name": member["name"],
        "member_phone": member.get("phone"),
        "check_in_at": iso(now),
        "date": today,
    }
    await db.attendance.insert_one(doc)
    return clean(doc)


@api.get("/attendance")
async def list_attendance(
    date: Optional[str] = None,
    member_id: Optional[str] = None,
    limit: int = 200,
    _: dict = Depends(get_current_user),
):
    q = {}
    if date:
        q["date"] = date
    else:
        q["date"] = today_utc().isoformat()
    if member_id:
        q["member_id"] = member_id
    return await db.attendance.find(q, {"_id": 0}).sort("check_in_at", -1).to_list(limit)


@api.get("/attendance/history/{member_id}")
async def member_attendance(member_id: str, _: dict = Depends(get_current_user)):
    return await db.attendance.find({"member_id": member_id}, {"_id": 0}).sort("check_in_at", -1).to_list(500)


# ============ Payments ============

@api.post("/payments", status_code=201)
async def create_payment(payload: PaymentIn, _: dict = Depends(get_current_user)):
    member = await db.members.find_one({"id": payload.member_id}, {"_id": 0})
    if not member:
        raise HTTPException(status_code=404, detail="Member not found")
    plan = await db.plans.find_one({"id": payload.plan_id}, {"_id": 0})
    if not plan:
        raise HTTPException(status_code=400, detail="Plan not found")

    # Extend expiry: from max(today, current expiry) + plan.duration_days
    today = today_utc()
    curr_expiry_str = member.get("expiry_date")
    try:
        curr_expiry = date.fromisoformat(curr_expiry_str) if curr_expiry_str else today
    except Exception:
        curr_expiry = today
    base = max(curr_expiry, today)
    new_expiry = base + timedelta(days=plan["duration_days"])

    now = datetime.now(timezone.utc)
    doc = {
        "id": str(uuid.uuid4()),
        "member_id": payload.member_id,
        "member_name": member["name"],
        "plan_id": payload.plan_id,
        "plan_name": plan["name"],
        "amount": float(payload.amount),
        "method": payload.method,
        "notes": payload.notes,
        "paid_at": iso(now),
        "date": today.isoformat(),
        "extends_from": base.isoformat(),
        "extends_to": new_expiry.isoformat(),
    }
    await db.payments.insert_one(doc)

    await db.members.update_one(
        {"id": payload.member_id},
        {"$set": {
            "expiry_date": new_expiry.isoformat(),
            "plan_id": payload.plan_id,
            "plan_name": plan["name"],
        }},
    )
    return clean(doc)


@api.get("/payments")
async def list_payments(
    member_id: Optional[str] = None,
    from_date: Optional[str] = None,
    to_date: Optional[str] = None,
    limit: int = 500,
    _: dict = Depends(get_current_user),
):
    q = {}
    if member_id:
        q["member_id"] = member_id
    date_q = {}
    if from_date:
        date_q["$gte"] = from_date
    if to_date:
        date_q["$lte"] = to_date
    if date_q:
        q["date"] = date_q
    return await db.payments.find(q, {"_id": 0}).sort("paid_at", -1).to_list(limit)


@api.get("/payments/pending")
async def pending_payments(_: dict = Depends(get_current_user)):
    """Members whose plan has expired — treated as pending fees."""
    today = today_utc().isoformat()
    members = await db.members.find({"expiry_date": {"$lt": today}}, {"_id": 0}).sort("expiry_date", 1).to_list(2000)
    return members


# ============ Dashboard ============

@api.get("/dashboard/stats")
async def dashboard(_: dict = Depends(get_current_user)):
    today = today_utc()
    today_str = today.isoformat()
    upcoming_str = (today + timedelta(days=7)).isoformat()

    total_members = await db.members.count_documents({})
    active_members = await db.members.count_documents({"expiry_date": {"$gte": today_str}})
    expired_members = await db.members.count_documents({"expiry_date": {"$lt": today_str}})
    expiring_soon = await db.members.count_documents({"expiry_date": {"$gte": today_str, "$lte": upcoming_str}})

    # Fees this month
    month_start = today.replace(day=1).isoformat()
    fees_this_month = 0.0
    async for p in db.payments.find({"date": {"$gte": month_start}}, {"amount": 1, "_id": 0}):
        fees_this_month += float(p.get("amount") or 0)

    total_trainers = await db.trainers.count_documents({})

    # Today's check-ins
    checkins_today = await db.attendance.count_documents({"date": today_str})

    # Recent members (5 latest)
    recent_members = await db.members.find({}, {"_id": 0}).sort("created_at", -1).limit(5).to_list(5)

    # Expiring in 7 days list
    expiring_list = await db.members.find(
        {"expiry_date": {"$gte": today_str, "$lte": upcoming_str}}, {"_id": 0}
    ).sort("expiry_date", 1).limit(10).to_list(10)

    return {
        "total_members": total_members,
        "active_members": active_members,
        "expired_members": expired_members,
        "expiring_soon": expiring_soon,
        "fees_this_month": round(fees_this_month, 2),
        "total_trainers": total_trainers,
        "checkins_today": checkins_today,
        "recent_members": recent_members,
        "expiring_list": expiring_list,
    }


# ============ Reports ============

@api.get("/reports/active-members")
async def report_active(_: dict = Depends(get_current_user)):
    return await db.members.find({"expiry_date": {"$gte": today_utc().isoformat()}}, {"_id": 0}).sort("name", 1).to_list(5000)


@api.get("/reports/expiring-members")
async def report_expiring(days: int = 30, _: dict = Depends(get_current_user)):
    today = today_utc().isoformat()
    upto = (today_utc() + timedelta(days=days)).isoformat()
    return await db.members.find(
        {"expiry_date": {"$gte": today, "$lte": upto}}, {"_id": 0}
    ).sort("expiry_date", 1).to_list(5000)


@api.get("/reports/monthly-income")
async def report_monthly(months: int = 6, _: dict = Depends(get_current_user)):
    # Group payments by month for last `months` months.
    today = today_utc().replace(day=1)
    buckets = []
    for i in range(months - 1, -1, -1):
        # start of month `i` months ago
        year = today.year
        month = today.month - i
        while month <= 0:
            month += 12
            year -= 1
        start = date(year, month, 1)
        # end = start of next month
        nxt_month = month + 1
        nxt_year = year
        if nxt_month > 12:
            nxt_month = 1
            nxt_year += 1
        end = date(nxt_year, nxt_month, 1)
        total = 0.0
        count = 0
        async for p in db.payments.find(
            {"date": {"$gte": start.isoformat(), "$lt": end.isoformat()}},
            {"amount": 1, "_id": 0},
        ):
            total += float(p.get("amount") or 0)
            count += 1
        buckets.append({
            "month": start.strftime("%b %Y"),
            "month_iso": start.isoformat(),
            "income": round(total, 2),
            "payments": count,
        })
    return buckets


# ============ CSV Import ============

CSV_FIELDS = [
    "name", "phone", "emergency_contact", "email", "gender", "dob",
    "height_cm", "weight_kg", "goal", "joining_date", "plan_name",
    "trainer_name", "notes",
]


@api.get("/members/import/template")
async def csv_template(_: dict = Depends(get_current_user)):
    """Return a sample CSV template."""
    header = ",".join(CSV_FIELDS)
    sample = ",".join([
        "Rahul Sharma", "+919999900001", "+919999900002", "rahul@example.com",
        "male", "1995-06-14", "175", "72", "Fat loss", "2026-07-01",
        "Monthly", "", "Prefers evening slot",
    ])
    body = header + "\n" + sample + "\n"
    return FastResponse(
        content=body,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=members-template.csv"},
    )


@api.post("/members/import")
async def import_members(file: UploadFile = File(...), _: dict = Depends(get_current_user)):
    """Bulk import members from a CSV file."""
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Please upload a .csv file")
    raw = await file.read()
    if len(raw) > 5 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="File too large (max 5 MB)")
    try:
        text = raw.decode("utf-8-sig")
    except UnicodeDecodeError:
        try:
            text = raw.decode("latin-1")
        except Exception:
            raise HTTPException(status_code=400, detail="Cannot decode file. Save as UTF-8 CSV.")

    reader = csv.DictReader(io.StringIO(text))
    plans = {p["name"].lower(): p async for p in db.plans.find({}, {"_id": 0})}
    trainers = {t["name"].lower(): t async for t in db.trainers.find({}, {"_id": 0})}

    imported = 0
    errors = []
    to_insert = []
    now = iso(datetime.now(timezone.utc))

    for i, row in enumerate(reader, start=2):  # header is row 1
        try:
            name = (row.get("name") or "").strip()
            phone = (row.get("phone") or "").strip()
            joining = (row.get("joining_date") or "").strip()
            plan_name = (row.get("plan_name") or "").strip()
            if not name or not phone or not joining or not plan_name:
                raise ValueError("name, phone, joining_date and plan_name are required")
            plan = plans.get(plan_name.lower())
            if not plan:
                raise ValueError(f"Plan '{plan_name}' not found")
            # date validate
            try:
                date.fromisoformat(joining)
            except Exception:
                raise ValueError(f"joining_date '{joining}' must be YYYY-MM-DD")
            trainer_name = (row.get("trainer_name") or "").strip()
            trainer = trainers.get(trainer_name.lower()) if trainer_name else None

            def _num(k):
                v = (row.get(k) or "").strip()
                if not v:
                    return None
                return float(v)

            doc = {
                "id": str(uuid.uuid4()),
                "name": name,
                "phone": phone,
                "emergency_contact": (row.get("emergency_contact") or "").strip() or None,
                "email": (row.get("email") or "").strip() or None,
                "gender": (row.get("gender") or "").strip().lower() or None,
                "dob": (row.get("dob") or "").strip() or None,
                "height_cm": _num("height_cm"),
                "weight_kg": _num("weight_kg"),
                "goal": (row.get("goal") or "").strip() or None,
                "joining_date": joining,
                "plan_id": plan["id"],
                "plan_name": plan["name"],
                "trainer_id": trainer["id"] if trainer else None,
                "trainer_name": trainer["name"] if trainer else None,
                "notes": (row.get("notes") or "").strip() or None,
                "expiry_date": _compute_expiry(joining, plan["duration_days"]),
                "created_at": now,
            }
            to_insert.append(doc)
        except Exception as e:
            errors.append({"row": i, "error": str(e)})

    if to_insert:
        await db.members.insert_many(to_insert)
        imported = len(to_insert)

    return {"imported": imported, "failed": len(errors), "errors": errors[:50]}


# ============ QR check-in ============

@api.get("/members/{mid}/qr")
async def member_qr(mid: str, _: dict = Depends(get_current_user)):
    """Return a PNG QR code for the member."""
    m = await db.members.find_one({"id": mid}, {"_id": 0, "name": 1, "id": 1})
    if not m:
        raise HTTPException(status_code=404, detail="Member not found")
    payload = f"ifit:{mid}"
    img = qrcode.make(payload, box_size=8, border=2)
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return FastResponse(content=buf.getvalue(), media_type="image/png",
                        headers={"Cache-Control": "public, max-age=600"})


@api.post("/attendance/qr", status_code=201)
async def qr_check_in(payload: QRCheckIn, _: dict = Depends(get_current_user)):
    code = payload.code.strip()
    # Accept both "ifit:<id>" and raw id
    mid = code[5:] if code.startswith("ifit:") else code
    member = await db.members.find_one({"id": mid}, {"_id": 0})
    if not member:
        raise HTTPException(status_code=404, detail="Invalid QR — member not found")
    today = today_utc().isoformat()
    existing = await db.attendance.find_one({"member_id": mid, "date": today})
    if existing:
        return {"ok": True, "already": True, "member": member}
    now = datetime.now(timezone.utc)
    doc = {
        "id": str(uuid.uuid4()),
        "member_id": mid,
        "member_name": member["name"],
        "member_phone": member.get("phone"),
        "check_in_at": iso(now),
        "date": today,
        "via": "qr",
    }
    await db.attendance.insert_one(doc)
    return {"ok": True, "already": False, "member": member, "check_in": clean(doc)}


# ============ Member photo ============

@api.post("/members/{mid}/photo")
async def upload_photo(mid: str, file: UploadFile = File(...), _: dict = Depends(get_current_user)):
    m = await db.members.find_one({"id": mid}, {"_id": 0})
    if not m:
        raise HTTPException(status_code=404, detail="Member not found")
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Please upload an image")
    raw = await file.read()
    if len(raw) > 8 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Image too large (max 8 MB)")
    try:
        img = Image.open(io.BytesIO(raw))
        img.load()
        # Handle EXIF orientation
        try:
            from PIL import ImageOps
            img = ImageOps.exif_transpose(img)
        except Exception:
            pass
        # Center-crop to square, resize to 512
        w, h = img.size
        side = min(w, h)
        left = (w - side) // 2
        top = (h - side) // 2
        img = img.crop((left, top, left + side, top + side)).resize((512, 512), Image.LANCZOS)
        if img.mode not in ("RGB", "L"):
            img = img.convert("RGB")
        # Delete old photo file if any
        old = m.get("photo_url")
        if old and old.startswith("/api/uploads/"):
            oldfp = MEDIA_DIR / old.split("/")[-1]
            if oldfp.exists():
                try:
                    oldfp.unlink()
                except Exception:
                    pass
        fname = f"{uuid.uuid4()}.jpg"
        (MEDIA_DIR / fname).write_bytes(_to_jpeg(img))
        url = f"/api/uploads/{fname}"
        await db.members.update_one({"id": mid}, {"$set": {"photo_url": url}})
        return {"photo_url": url}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid image: {e}")


def _to_jpeg(img: Image.Image) -> bytes:
    buf = io.BytesIO()
    img.save(buf, "JPEG", quality=88, optimize=True, progressive=True)
    return buf.getvalue()


@api.delete("/members/{mid}/photo")
async def delete_photo(mid: str, _: dict = Depends(get_current_user)):
    m = await db.members.find_one({"id": mid}, {"_id": 0})
    if not m:
        raise HTTPException(status_code=404, detail="Member not found")
    old = m.get("photo_url")
    if old and old.startswith("/api/uploads/"):
        oldfp = MEDIA_DIR / old.split("/")[-1]
        if oldfp.exists():
            try:
                oldfp.unlink()
            except Exception:
                pass
    await db.members.update_one({"id": mid}, {"$set": {"photo_url": None}})
    return {"ok": True}


@api.get("/uploads/{filename}")
async def serve_upload(filename: str):
    if "/" in filename or ".." in filename:
        raise HTTPException(status_code=400, detail="Bad filename")
    fp = MEDIA_DIR / filename
    if not fp.exists():
        raise HTTPException(status_code=404, detail="Not found")
    return FileResponse(fp, headers={"Cache-Control": "public, max-age=86400"})


# ============ Root ============

@api.get("/")
async def root():
    return {"app": "Iron Fit Gym Management", "status": "online"}


# ============ Seeding ============

DEFAULT_PLANS = [
    {"name": "Monthly", "duration_type": "monthly", "duration_days": 30, "price": 1500, "active": True},
    {"name": "Quarterly", "duration_type": "quarterly", "duration_days": 90, "price": 4000, "active": True},
    {"name": "Half-Yearly", "duration_type": "halfyearly", "duration_days": 180, "price": 7000, "active": True},
    {"name": "Yearly", "duration_type": "yearly", "duration_days": 365, "price": 12000, "active": True},
]


async def seed_users():
    async def upsert(email_env, pass_env, role, name):
        email = os.environ.get(email_env, "").lower()
        pw = os.environ.get(pass_env, "")
        if not email or not pw:
            return
        existing = await db.users.find_one({"email": email})
        if not existing:
            await db.users.insert_one({
                "id": str(uuid.uuid4()),
                "email": email,
                "password_hash": hash_pw(pw),
                "name": name,
                "role": role,
                "created_at": iso(datetime.now(timezone.utc)),
            })
            log.info(f"Seeded {role}: {email}")
        elif not verify_pw(pw, existing["password_hash"]):
            await db.users.update_one({"email": email}, {"$set": {"password_hash": hash_pw(pw), "role": role, "name": name}})
            log.info(f"Refreshed {role} password: {email}")

    await upsert("OWNER_EMAIL", "OWNER_PASSWORD", "owner", "Gym Owner")
    await upsert("RECEPTIONIST_EMAIL", "RECEPTIONIST_PASSWORD", "receptionist", "Front Desk")


async def seed_plans():
    if await db.plans.count_documents({}) == 0:
        docs = [{**p, "id": str(uuid.uuid4())} for p in DEFAULT_PLANS]
        await db.plans.insert_many(docs)
        log.info(f"Seeded {len(docs)} plans")


@app.on_event("startup")
async def _startup():
    await db.users.create_index("email", unique=True)
    await db.members.create_index("phone")
    await db.members.create_index("expiry_date")
    await db.attendance.create_index([("member_id", 1), ("date", 1)])
    await db.payments.create_index("date")
    await seed_users()
    await seed_plans()
    log.info("Startup complete")


@app.on_event("shutdown")
async def _shutdown():
    client.close()


app.include_router(api)
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
