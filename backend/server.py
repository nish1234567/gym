"""Iron Vault Gym backend — full CMS + auth + inquiries.

Roles: superadmin (system owner) creates admin users; admin manages content.
"""
from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

import os
import io
import uuid
import logging
import secrets
from datetime import datetime, timezone, timedelta
from typing import List, Optional, Literal

import bcrypt
import jwt
from PIL import Image
from fastapi import (
    FastAPI, APIRouter, HTTPException, Depends, Request, Response,
    UploadFile, File, Form, status,
)
from fastapi.responses import FileResponse
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, ConfigDict, EmailStr


# =========================================================
# Configuration & singletons
# =========================================================

MONGO_URL = os.environ["MONGO_URL"]
DB_NAME = os.environ["DB_NAME"]
JWT_SECRET = os.environ.get("JWT_SECRET", secrets.token_hex(32))
JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_MINUTES = 60 * 12  # 12h admin sessions
MEDIA_DIR = Path(os.environ.get("MEDIA_DIR", str(ROOT_DIR / "uploads")))
MEDIA_DIR.mkdir(parents=True, exist_ok=True)

client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

app = FastAPI(title="Iron Vault Gym API")
api = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO,
                    format='%(asctime)s - %(levelname)s - %(message)s')
log = logging.getLogger("ironvault")


# =========================================================
# Password / JWT helpers
# =========================================================

def hash_password(pw: str) -> str:
    return bcrypt.hashpw(pw.encode(), bcrypt.gensalt()).decode()


def verify_password(pw: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(pw.encode(), hashed.encode())
    except Exception:
        return False


def create_access_token(user_id: str, role: str, email: str) -> str:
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
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token")
        user = await db.users.find_one({"id": payload["sub"]}, {"password_hash": 0, "_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User no longer exists")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Session expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


async def require_admin(user: dict = Depends(get_current_user)) -> dict:
    if user.get("role") not in ("admin", "superadmin"):
        raise HTTPException(status_code=403, detail="Admin access required")
    return user


async def require_superadmin(user: dict = Depends(get_current_user)) -> dict:
    if user.get("role") != "superadmin":
        raise HTTPException(status_code=403, detail="Superadmin access required")
    return user


# =========================================================
# Models
# =========================================================

Role = Literal["superadmin", "admin"]


class UserPublic(BaseModel):
    id: str
    email: EmailStr
    name: str
    role: Role
    created_at: datetime


class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)
    name: str = Field(min_length=1, max_length=80)
    role: Role = "admin"


class LoginPayload(BaseModel):
    email: EmailStr
    password: str


class Media(BaseModel):
    id: str
    filename: str
    mime: str
    size_bytes: int
    width: int
    height: int
    url: str
    created_at: datetime


class Facility(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    image_url: Optional[str] = None
    order: int = 0
    span: Optional[str] = None
    tall: bool = False


class ClassItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    number: str
    name: str
    schedule: str
    duration: str
    tag: str
    order: int = 0


class Trainer(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    role: str
    credentials: str
    image_url: Optional[str] = None
    order: int = 0


class Tier(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    tag: str
    price: str
    perks: List[str] = []
    highlight: bool = False
    order: int = 0


class Testimonial(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    quote: str
    name: str
    role: str
    order: int = 0


class Settings(BaseModel):
    """Single-doc site settings."""
    brand_name: str = "Iron Vault"
    hero_eyebrow: str = "Est. 2014 · Downtown Elite"
    hero_title_1: str = "Unlock your"
    hero_title_2: str = "elite"
    hero_title_3: str = "potential."
    hero_subtitle: str = (
        "A tactical training facility built for people who don't do average. "
        "Iron plates, cold plunges, real coaches — no mirrors-only fluff."
    )
    hero_image_url: str = (
        "https://images.pexels.com/photos/1552106/pexels-photo-1552106.jpeg"
        "?auto=compress&cs=tinysrgb&w=1920"
    )
    stat_area: str = "12,000"
    stat_classes: str = "40+"
    stat_coaches: str = "22"
    stat_hours: str = "24/7"
    address_line1: str = "42 Warehouse Rd"
    address_line2: str = "Cross District"
    phone: str = "+1 (555) 010-0142"
    email: str = "hello@ironvault.gym"
    hours_weekday: str = "Mon–Fri · 05:00 → 23:00"
    hours_weekend: str = "Sat–Sun · 06:00 → 22:00"
    footer_tagline: str = (
        "A tactical training facility for people who take their strength seriously. "
        "Est. 2014. Downtown District."
    )


class InquiryStatus(BaseModel):
    status: Literal["new", "contacted", "booked", "closed"]


class Inquiry(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: EmailStr
    phone: str
    interest: str
    preferred_date: Optional[str] = None
    message: Optional[str] = None
    status: str = "new"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class InquiryCreate(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: EmailStr
    phone: str = Field(min_length=6, max_length=25)
    interest: str = Field(min_length=2, max_length=40)
    preferred_date: Optional[str] = Field(default=None, max_length=20)
    message: Optional[str] = Field(default=None, max_length=1000)


# =========================================================
# Helpers
# =========================================================

def _clean(doc: dict) -> dict:
    if doc is None:
        return doc
    doc.pop("_id", None)
    for k, v in list(doc.items()):
        if isinstance(v, datetime):
            doc[k] = v.isoformat() if v.tzinfo else v.replace(tzinfo=timezone.utc).isoformat()
    return doc


def _process_image(raw: bytes, max_dim: int = 1920) -> tuple[bytes, int, int, str]:
    """Optimise image: resize if bigger than max_dim, keep quality ~88%."""
    img = Image.open(io.BytesIO(raw))
    img.load()
    fmt = (img.format or "JPEG").upper()

    # Handle EXIF orientation
    try:
        from PIL import ImageOps
        img = ImageOps.exif_transpose(img)
    except Exception:
        pass

    w, h = img.size
    scale = min(1.0, max_dim / max(w, h))
    if scale < 1.0:
        img = img.resize((int(w * scale), int(h * scale)), Image.LANCZOS)
        w, h = img.size

    out = io.BytesIO()
    if fmt in ("JPEG", "JPG"):
        if img.mode not in ("RGB", "L"):
            img = img.convert("RGB")
        img.save(out, "JPEG", quality=88, optimize=True, progressive=True)
        ext = "jpg"
        mime = "image/jpeg"
    elif fmt == "PNG":
        img.save(out, "PNG", optimize=True)
        ext = "png"
        mime = "image/png"
    elif fmt == "WEBP":
        img.save(out, "WEBP", quality=88, method=5)
        ext = "webp"
        mime = "image/webp"
    else:
        if img.mode not in ("RGB", "L"):
            img = img.convert("RGB")
        img.save(out, "JPEG", quality=88, optimize=True, progressive=True)
        ext = "jpg"
        mime = "image/jpeg"

    return out.getvalue(), w, h, ext + "|" + mime


# =========================================================
# Auth routes
# =========================================================

@api.post("/auth/login")
async def login(payload: LoginPayload, response: Response):
    email = payload.email.lower()
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token(user["id"], user["role"], user["email"])
    response.set_cookie(
        key="access_token", value=token, httponly=True, secure=False,
        samesite="lax", max_age=ACCESS_TOKEN_MINUTES * 60, path="/",
    )
    return {
        "token": token,
        "user": {
            "id": user["id"], "email": user["email"],
            "name": user["name"], "role": user["role"],
        },
    }


@api.post("/auth/logout")
async def logout(response: Response, _: dict = Depends(get_current_user)):
    response.delete_cookie("access_token", path="/")
    return {"ok": True}


@api.get("/auth/me")
async def me(user: dict = Depends(get_current_user)):
    return user


# =========================================================
# User management (superadmin)
# =========================================================

@api.get("/admin/users")
async def list_users(_: dict = Depends(require_superadmin)):
    users = await db.users.find({}, {"password_hash": 0, "_id": 0}).sort("created_at", 1).to_list(200)
    return [_clean(u) for u in users]


@api.post("/admin/users", status_code=201)
async def create_user(payload: UserCreate, _: dict = Depends(require_superadmin)):
    email = payload.email.lower()
    if await db.users.find_one({"email": email}):
        raise HTTPException(status_code=409, detail="Email already exists")
    doc = {
        "id": str(uuid.uuid4()),
        "email": email,
        "password_hash": hash_password(payload.password),
        "name": payload.name,
        "role": payload.role,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.users.insert_one(doc)
    doc.pop("password_hash")
    return _clean(doc)


@api.delete("/admin/users/{uid}")
async def delete_user(uid: str, current: dict = Depends(require_superadmin)):
    if uid == current["id"]:
        raise HTTPException(status_code=400, detail="Cannot delete yourself")
    res = await db.users.delete_one({"id": uid})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"ok": True}


# =========================================================
# Media (upload / list / delete / serve)
# =========================================================

@api.post("/admin/media")
async def upload_media(file: UploadFile = File(...), _: dict = Depends(require_admin)):
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Only image uploads allowed")
    raw = await file.read()
    if len(raw) > 15 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Image too large (max 15 MB)")
    try:
        data, w, h, ext_mime = _process_image(raw)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid image: {e}")
    ext, mime = ext_mime.split("|")
    mid = str(uuid.uuid4())
    filename = f"{mid}.{ext}"
    (MEDIA_DIR / filename).write_bytes(data)
    doc = {
        "id": mid, "filename": filename, "mime": mime,
        "size_bytes": len(data), "width": w, "height": h,
        "url": f"/api/media/{filename}",
        "original_name": file.filename or "upload",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.media.insert_one(doc)
    return _clean(doc)


@api.get("/admin/media")
async def list_media(_: dict = Depends(require_admin)):
    docs = await db.media.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)
    return docs


@api.delete("/admin/media/{mid}")
async def delete_media(mid: str, _: dict = Depends(require_admin)):
    doc = await db.media.find_one({"id": mid})
    if not doc:
        raise HTTPException(status_code=404, detail="Not found")
    fp = MEDIA_DIR / doc["filename"]
    if fp.exists():
        try:
            fp.unlink()
        except Exception:
            pass
    await db.media.delete_one({"id": mid})
    return {"ok": True}


@api.get("/media/{filename}")
async def serve_media(filename: str):
    # Guard against path traversal
    if "/" in filename or ".." in filename:
        raise HTTPException(status_code=400, detail="Bad filename")
    fp = MEDIA_DIR / filename
    if not fp.exists():
        raise HTTPException(status_code=404, detail="Not found")
    return FileResponse(fp, headers={"Cache-Control": "public, max-age=86400"})


# =========================================================
# Generic content CRUD factory
# =========================================================

COLLECTIONS = {
    "facilities": Facility,
    "classes": ClassItem,
    "trainers": Trainer,
    "tiers": Tier,
    "testimonials": Testimonial,
}


def _register_content_routes(name: str, Model):
    coll = db[name]

    @api.get(f"/content/{name}")
    async def _list_public():
        docs = await coll.find({}, {"_id": 0}).sort("order", 1).to_list(200)
        return docs

    @api.post(f"/admin/{name}", status_code=201, dependencies=[Depends(require_admin)])
    async def _create(payload: Model):
        doc = payload.model_dump()
        doc["id"] = doc.get("id") or str(uuid.uuid4())
        await coll.insert_one(doc)
        return _clean(doc)

    @api.put(f"/admin/{name}/{{item_id}}", dependencies=[Depends(require_admin)])
    async def _update(item_id: str, payload: Model):
        data = payload.model_dump(exclude_unset=False)
        data["id"] = item_id
        res = await coll.update_one({"id": item_id}, {"$set": data}, upsert=False)
        if res.matched_count == 0:
            raise HTTPException(status_code=404, detail="Not found")
        doc = await coll.find_one({"id": item_id}, {"_id": 0})
        return doc

    @api.delete(f"/admin/{name}/{{item_id}}", dependencies=[Depends(require_admin)])
    async def _delete(item_id: str):
        res = await coll.delete_one({"id": item_id})
        if res.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Not found")
        return {"ok": True}


for _n, _m in COLLECTIONS.items():
    _register_content_routes(_n, _m)


# =========================================================
# Settings (singleton)
# =========================================================

async def get_settings_doc() -> dict:
    doc = await db.settings.find_one({"_id": "site"})
    if not doc:
        default = Settings().model_dump()
        default["_id"] = "site"
        await db.settings.insert_one(default)
        doc = default
    doc.pop("_id", None)
    return doc


@api.get("/content/settings")
async def get_settings():
    return await get_settings_doc()


@api.put("/admin/settings", dependencies=[Depends(require_admin)])
async def update_settings(payload: Settings):
    data = payload.model_dump()
    await db.settings.update_one({"_id": "site"}, {"$set": data}, upsert=True)
    return data


# =========================================================
# Aggregate content for public site
# =========================================================

@api.get("/content/all")
async def get_all_content():
    tasks = {name: db[name].find({}, {"_id": 0}).sort("order", 1).to_list(200)
             for name in COLLECTIONS.keys()}
    import asyncio
    keys = list(tasks.keys())
    results = await asyncio.gather(*tasks.values())
    out = dict(zip(keys, results))
    out["settings"] = await get_settings_doc()
    return out


# =========================================================
# Inquiry routes (public POST, admin manage)
# =========================================================

@api.post("/inquiries", status_code=201)
async def create_inquiry(payload: InquiryCreate):
    inquiry = Inquiry(**payload.model_dump())
    doc = inquiry.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    await db.inquiries.insert_one(doc)
    doc.pop("_id", None)
    return doc


@api.get("/admin/inquiries")
async def list_inquiries(_: dict = Depends(require_admin)):
    docs = await db.inquiries.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)
    return docs


@api.patch("/admin/inquiries/{iid}")
async def update_inquiry(iid: str, payload: InquiryStatus, _: dict = Depends(require_admin)):
    res = await db.inquiries.update_one({"id": iid}, {"$set": {"status": payload.status}})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return {"ok": True}


@api.delete("/admin/inquiries/{iid}")
async def delete_inquiry(iid: str, _: dict = Depends(require_admin)):
    res = await db.inquiries.delete_one({"id": iid})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return {"ok": True}


# =========================================================
# Root
# =========================================================

@api.get("/")
async def root():
    return {"message": "Iron Vault Gym API", "status": "online"}


# =========================================================
# Seeding
# =========================================================

DEFAULT_FACILITIES = [
    {"name": "Strength Zone",
     "description": "Rogue racks, calibrated plates, deadlift platforms and Eleiko bars for real lifters.",
     "image_url": "https://images.unsplash.com/photo-1672344048213-76b6e77304bd?w=1400&q=80&auto=format&fit=crop",
     "span": "lg:col-span-7 lg:row-span-2", "tall": True, "order": 1},
    {"name": "Cardio Deck",
     "description": "Woodway treadmills · Assault bikes · Concept2 rowers.",
     "image_url": "https://images.unsplash.com/photo-1770513649465-2c60c8039806?w=1000&q=80&auto=format&fit=crop",
     "span": "lg:col-span-5", "tall": False, "order": 2},
    {"name": "Class Studio",
     "description": "HIIT · Boxing · Mobility · Yoga.",
     "image_url": "https://images.pexels.com/photos/3875503/pexels-photo-3875503.jpeg?auto=compress&cs=tinysrgb&w=1000",
     "span": "lg:col-span-5", "tall": False, "order": 3},
    {"name": "Recovery Lounge",
     "description": "Cold plunge · Sauna · Compression boots · Percussion therapy.",
     "image_url": "https://images.unsplash.com/photo-1607962837359-5e7e89f86776?w=1400&q=80&auto=format&fit=crop",
     "span": "lg:col-span-8", "tall": False, "order": 4},
    {"name": "Locker Rooms",
     "description": "Private lockers, showers, towel service.",
     "image_url": "https://images.pexels.com/photos/4162587/pexels-photo-4162587.jpeg?auto=compress&cs=tinysrgb&w=1000",
     "span": "lg:col-span-4", "tall": False, "order": 5},
]

DEFAULT_CLASSES = [
    {"number": "01", "name": "Iron Strength", "schedule": "Mon · Wed · Fri · 06:00", "duration": "60 min", "tag": "Strength", "order": 1},
    {"number": "02", "name": "Metcon HIIT", "schedule": "Tue · Thu · 07:00", "duration": "45 min", "tag": "Conditioning", "order": 2},
    {"number": "03", "name": "Boxing Fundamentals", "schedule": "Mon · Thu · 18:30", "duration": "60 min", "tag": "Combat", "order": 3},
    {"number": "04", "name": "Mobility & Yoga", "schedule": "Wed · Sun · 08:00", "duration": "50 min", "tag": "Recovery", "order": 4},
    {"number": "05", "name": "Power Sprint", "schedule": "Sat · 09:00", "duration": "40 min", "tag": "Cardio", "order": 5},
    {"number": "06", "name": "Olympic Lifting", "schedule": "Tue · Sat · 17:00", "duration": "75 min", "tag": "Strength", "order": 6},
]

DEFAULT_TRAINERS = [
    {"name": "Marcus Vale", "role": "Head Strength Coach", "credentials": "CSCS · 12 yr",
     "image_url": "https://images.pexels.com/photos/3912944/pexels-photo-3912944.jpeg?auto=compress&cs=tinysrgb&w=700",
     "order": 1},
    {"name": "Ines Kovač", "role": "Conditioning Lead", "credentials": "NASM · 9 yr",
     "image_url": "https://images.pexels.com/photos/10960029/pexels-photo-10960029.jpeg?auto=compress&cs=tinysrgb&w=700",
     "order": 2},
    {"name": "David Otieno", "role": "Boxing & Combat", "credentials": "Pro · 15 yr",
     "image_url": "https://images.pexels.com/photos/4753996/pexels-photo-4753996.jpeg?auto=compress&cs=tinysrgb&w=700",
     "order": 3},
    {"name": "Sana Ahmed", "role": "Mobility & Yoga", "credentials": "E-RYT 500",
     "image_url": "https://images.pexels.com/photos/3822621/pexels-photo-3822621.jpeg?auto=compress&cs=tinysrgb&w=700",
     "order": 4},
]

DEFAULT_TIERS = [
    {"name": "Essential", "tag": "Solo lifters", "price": "49", "highlight": False, "order": 1,
     "perks": ["24/7 gym floor access", "All zones + locker rooms", "1 intro coaching session", "App-based workout library"]},
    {"name": "Elite", "tag": "Most popular", "price": "129", "highlight": True, "order": 2,
     "perks": ["Everything in Essential", "Unlimited group classes", "Recovery lounge access", "Monthly programming review", "Guest passes (2/mo)"]},
    {"name": "Signature", "tag": "1-on-1 coaching", "price": "289", "highlight": False, "order": 3,
     "perks": ["Everything in Elite", "4x personal training / mo", "InBody + biometric tracking", "Custom nutrition plan", "Priority booking"]},
]

DEFAULT_TESTIMONIALS = [
    {"quote": "Iron Vault ruined every other gym for me. The coaching is on another level — 6 months in and I hit a 180kg deadlift.",
     "name": "Priya S.", "role": "Member · 2 yrs", "order": 1},
    {"quote": "It's a real gym for people who actually train. No selfie stations, no fluff. Just plates, coaches, and pressure.",
     "name": "Andres L.", "role": "Member · 3 yrs", "order": 2},
    {"quote": "The recovery lounge alone is worth the membership. Sauna, cold plunge, boots — I've never felt better at 42.",
     "name": "Meera K.", "role": "Member · 1 yr", "order": 3},
]


async def seed_users():
    """Create superadmin and admin if not exists (idempotent + password refresh)."""
    async def upsert(email_env, pass_env, role, name):
        email = os.environ.get(email_env, "").lower()
        password = os.environ.get(pass_env, "")
        if not email or not password:
            return
        existing = await db.users.find_one({"email": email})
        if not existing:
            await db.users.insert_one({
                "id": str(uuid.uuid4()),
                "email": email,
                "password_hash": hash_password(password),
                "name": name,
                "role": role,
                "created_at": datetime.now(timezone.utc).isoformat(),
            })
            log.info(f"Seeded {role} user: {email}")
        else:
            # keep password in sync with env if changed
            if not verify_password(password, existing["password_hash"]):
                await db.users.update_one(
                    {"email": email},
                    {"$set": {"password_hash": hash_password(password), "role": role, "name": name}},
                )
                log.info(f"Updated {role} password for {email}")

    await upsert("SUPERADMIN_EMAIL", "SUPERADMIN_PASSWORD", "superadmin", "Super Admin")
    await upsert("ADMIN_EMAIL", "ADMIN_PASSWORD", "admin", "Gym Admin")


async def seed_content():
    """Seed content only if collection empty."""
    seeds = [
        ("facilities", DEFAULT_FACILITIES),
        ("classes", DEFAULT_CLASSES),
        ("trainers", DEFAULT_TRAINERS),
        ("tiers", DEFAULT_TIERS),
        ("testimonials", DEFAULT_TESTIMONIALS),
    ]
    for coll_name, docs in seeds:
        if await db[coll_name].count_documents({}) == 0:
            enriched = []
            for d in docs:
                d = {**d, "id": str(uuid.uuid4())}
                enriched.append(d)
            await db[coll_name].insert_many(enriched)
            log.info(f"Seeded {len(enriched)} items into {coll_name}")

    # settings
    await get_settings_doc()


@app.on_event("startup")
async def _startup():
    await db.users.create_index("email", unique=True)
    for c in COLLECTIONS.keys():
        await db[c].create_index("order")
    await seed_users()
    await seed_content()
    log.info("Startup complete.")


@app.on_event("shutdown")
async def _shutdown():
    client.close()


# =========================================================
# Mount router + CORS
# =========================================================

app.include_router(api)
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
