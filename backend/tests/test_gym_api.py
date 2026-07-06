"""Iron Fit Gym Management — backend API tests."""
import os
from datetime import date, timedelta
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://gym-portal-102.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"

OWNER = {"email": "owner@ironfit.gym", "password": "Owner@2026"}
RECEP = {"email": "reception@ironfit.gym", "password": "Reception@2026"}


# ---------- Fixtures ----------
@pytest.fixture(scope="session")
def owner_token():
    r = requests.post(f"{API}/auth/login", json=OWNER, timeout=15)
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["user"]["role"] == "owner"
    return data["token"]


@pytest.fixture(scope="session")
def recep_token():
    r = requests.post(f"{API}/auth/login", json=RECEP, timeout=15)
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["user"]["role"] == "receptionist"
    return data["token"]


@pytest.fixture
def oh(owner_token):
    return {"Authorization": f"Bearer {owner_token}"}


@pytest.fixture
def rh(recep_token):
    return {"Authorization": f"Bearer {recep_token}"}


# ---------- Auth ----------
class TestAuth:
    def test_login_bad_password(self):
        r = requests.post(f"{API}/auth/login", json={"email": OWNER["email"], "password": "wrong"})
        assert r.status_code == 401

    def test_me_requires_token(self):
        r = requests.get(f"{API}/auth/me")
        assert r.status_code == 401

    def test_me_returns_user(self, oh):
        r = requests.get(f"{API}/auth/me", headers=oh)
        assert r.status_code == 200
        assert r.json()["role"] == "owner"


# ---------- Plans ----------
class TestPlans:
    def test_list_seeded(self, oh):
        r = requests.get(f"{API}/plans", headers=oh)
        assert r.status_code == 200
        plans = r.json()
        names = {p["name"] for p in plans}
        assert {"Monthly", "Quarterly", "Half-Yearly", "Yearly"}.issubset(names)

    def test_create_update_delete_plan(self, oh):
        p = {"name": "TEST_Plan", "duration_type": "monthly", "duration_days": 45, "price": 999, "active": True}
        r = requests.post(f"{API}/plans", json=p, headers=oh)
        assert r.status_code == 201, r.text
        pid = r.json()["id"]

        p2 = {**p, "price": 1200}
        r = requests.put(f"{API}/plans/{pid}", json=p2, headers=oh)
        assert r.status_code == 200
        assert r.json()["price"] == 1200

        r = requests.delete(f"{API}/plans/{pid}", headers=oh)
        assert r.status_code == 200

    def test_receptionist_cannot_delete_plan(self, oh, rh):
        p = {"name": "TEST_Plan_RBAC", "duration_type": "monthly", "duration_days": 30, "price": 100, "active": True}
        r = requests.post(f"{API}/plans", json=p, headers=oh)
        pid = r.json()["id"]
        r = requests.delete(f"{API}/plans/{pid}", headers=rh)
        assert r.status_code == 403
        # cleanup
        requests.delete(f"{API}/plans/{pid}", headers=oh)

    def test_delete_plan_in_use_400(self, oh):
        # Use Monthly plan (already used by any TEST members? we ensure by creating one)
        plans = requests.get(f"{API}/plans", headers=oh).json()
        monthly = next(p for p in plans if p["name"] == "Monthly")
        m = {"name": "TEST_PlanUseMember", "phone": "9999900001",
             "joining_date": date.today().isoformat(), "plan_id": monthly["id"]}
        rm = requests.post(f"{API}/members", json=m, headers=oh)
        assert rm.status_code == 201
        mid = rm.json()["id"]
        r = requests.delete(f"{API}/plans/{monthly['id']}", headers=oh)
        assert r.status_code == 400
        # cleanup member
        requests.delete(f"{API}/members/{mid}", headers=oh)


# ---------- Members ----------
class TestMembers:
    def test_create_member_auto_expiry(self, oh):
        plans = requests.get(f"{API}/plans", headers=oh).json()
        monthly = next(p for p in plans if p["name"] == "Monthly")
        jd = date.today().isoformat()
        payload = {"name": "TEST_John", "phone": "9990001111", "joining_date": jd, "plan_id": monthly["id"],
                   "height_cm": 175, "weight_kg": 70, "goal": "fitness", "gender": "male",
                   "emergency_contact": "9998887777"}
        r = requests.post(f"{API}/members", json=payload, headers=oh)
        assert r.status_code == 201, r.text
        m = r.json()
        expected = (date.today() + timedelta(days=monthly["duration_days"])).isoformat()
        assert m["expiry_date"] == expected
        assert m["plan_name"] == "Monthly"
        # cleanup
        requests.delete(f"{API}/members/{m['id']}", headers=oh)

    def test_search_and_status_filter(self, oh):
        plans = requests.get(f"{API}/plans", headers=oh).json()
        monthly = next(p for p in plans if p["name"] == "Monthly")
        # active member
        m1 = requests.post(f"{API}/members", json={
            "name": "TEST_ActiveSearch", "phone": "9110000001",
            "joining_date": date.today().isoformat(), "plan_id": monthly["id"]}, headers=oh).json()
        # expired member (joined 60 days ago on 30-day plan)
        m2 = requests.post(f"{API}/members", json={
            "name": "TEST_ExpiredSearch", "phone": "9110000002",
            "joining_date": (date.today() - timedelta(days=60)).isoformat(), "plan_id": monthly["id"]}, headers=oh).json()

        r = requests.get(f"{API}/members?q=ActiveSearch", headers=oh)
        assert r.status_code == 200
        assert any(x["id"] == m1["id"] for x in r.json())

        r = requests.get(f"{API}/members?status=active", headers=oh)
        ids = {x["id"] for x in r.json()}
        assert m1["id"] in ids
        assert m2["id"] not in ids

        r = requests.get(f"{API}/members?status=expired", headers=oh)
        ids = {x["id"] for x in r.json()}
        assert m2["id"] in ids
        # cleanup
        requests.delete(f"{API}/members/{m1['id']}", headers=oh)
        requests.delete(f"{API}/members/{m2['id']}", headers=oh)

    def test_update_recomputes_expiry(self, oh):
        plans = requests.get(f"{API}/plans", headers=oh).json()
        monthly = next(p for p in plans if p["name"] == "Monthly")
        yearly = next(p for p in plans if p["name"] == "Yearly")
        jd = date.today().isoformat()
        m = requests.post(f"{API}/members", json={
            "name": "TEST_UpdExpiry", "phone": "9110000003",
            "joining_date": jd, "plan_id": monthly["id"]}, headers=oh).json()
        r = requests.put(f"{API}/members/{m['id']}", json={"plan_id": yearly["id"]}, headers=oh)
        assert r.status_code == 200
        expected = (date.today() + timedelta(days=yearly["duration_days"])).isoformat()
        assert r.json()["expiry_date"] == expected
        requests.delete(f"{API}/members/{m['id']}", headers=oh)

    def test_receptionist_cannot_delete_member(self, oh, rh):
        plans = requests.get(f"{API}/plans", headers=oh).json()
        monthly = next(p for p in plans if p["name"] == "Monthly")
        m = requests.post(f"{API}/members", json={
            "name": "TEST_RBACdel", "phone": "9110000009",
            "joining_date": date.today().isoformat(), "plan_id": monthly["id"]}, headers=oh).json()
        r = requests.delete(f"{API}/members/{m['id']}", headers=rh)
        assert r.status_code == 403
        requests.delete(f"{API}/members/{m['id']}", headers=oh)


# ---------- Attendance ----------
class TestAttendance:
    def test_check_in_and_dedupe(self, oh):
        plans = requests.get(f"{API}/plans", headers=oh).json()
        monthly = next(p for p in plans if p["name"] == "Monthly")
        m = requests.post(f"{API}/members", json={
            "name": "TEST_Att", "phone": "9110000010",
            "joining_date": date.today().isoformat(), "plan_id": monthly["id"]}, headers=oh).json()
        r = requests.post(f"{API}/attendance", json={"member_id": m["id"]}, headers=oh)
        assert r.status_code == 201
        r2 = requests.post(f"{API}/attendance", json={"member_id": m["id"]}, headers=oh)
        assert r2.status_code == 409

        today = date.today().isoformat()
        r = requests.get(f"{API}/attendance?date={today}", headers=oh)
        assert r.status_code == 200
        assert any(a["member_id"] == m["id"] for a in r.json())
        requests.delete(f"{API}/members/{m['id']}", headers=oh)


# ---------- Payments ----------
class TestPayments:
    def test_payment_extends_expiry(self, oh):
        plans = requests.get(f"{API}/plans", headers=oh).json()
        monthly = next(p for p in plans if p["name"] == "Monthly")
        # Member joined last month → expiry in the past
        jd = (date.today() - timedelta(days=45)).isoformat()
        m = requests.post(f"{API}/members", json={
            "name": "TEST_Pay", "phone": "9110000020",
            "joining_date": jd, "plan_id": monthly["id"]}, headers=oh).json()
        # expiry should be in the past
        assert m["expiry_date"] < date.today().isoformat()
        # Pay
        r = requests.post(f"{API}/payments", json={
            "member_id": m["id"], "plan_id": monthly["id"], "amount": monthly["price"], "method": "upi"
        }, headers=oh)
        assert r.status_code == 201
        # expiry should be today + 30
        new_expiry = requests.get(f"{API}/members/{m['id']}", headers=oh).json()["expiry_date"]
        expected = (date.today() + timedelta(days=monthly["duration_days"])).isoformat()
        assert new_expiry == expected

        # payments filter by member
        r = requests.get(f"{API}/payments?member_id={m['id']}", headers=oh)
        assert r.status_code == 200 and len(r.json()) >= 1

        requests.delete(f"{API}/members/{m['id']}", headers=oh)

    def test_pending_returns_expired(self, oh):
        plans = requests.get(f"{API}/plans", headers=oh).json()
        monthly = next(p for p in plans if p["name"] == "Monthly")
        m = requests.post(f"{API}/members", json={
            "name": "TEST_Pending", "phone": "9110000021",
            "joining_date": (date.today() - timedelta(days=60)).isoformat(), "plan_id": monthly["id"]}, headers=oh).json()
        r = requests.get(f"{API}/payments/pending", headers=oh)
        assert r.status_code == 200
        assert any(x["id"] == m["id"] for x in r.json())
        requests.delete(f"{API}/members/{m['id']}", headers=oh)


# ---------- Trainers ----------
class TestTrainers:
    def test_trainer_flow(self, oh):
        r = requests.post(f"{API}/trainers", json={"name": "TEST_Trainer", "phone": "9999", "speciality": "Cardio"}, headers=oh)
        assert r.status_code == 201
        tid = r.json()["id"]
        r = requests.get(f"{API}/trainers", headers=oh)
        assert any(t["id"] == tid and "assigned_count" in t for t in r.json())
        r = requests.delete(f"{API}/trainers/{tid}", headers=oh)
        assert r.status_code == 200

    def test_trainer_delete_nulls_member(self, oh):
        plans = requests.get(f"{API}/plans", headers=oh).json()
        monthly = next(p for p in plans if p["name"] == "Monthly")
        tr = requests.post(f"{API}/trainers", json={"name": "TEST_Tr2"}, headers=oh).json()
        m = requests.post(f"{API}/members", json={
            "name": "TEST_TrMem", "phone": "9110000030",
            "joining_date": date.today().isoformat(), "plan_id": monthly["id"],
            "trainer_id": tr["id"]}, headers=oh).json()
        assert m["trainer_name"] == "TEST_Tr2"
        requests.delete(f"{API}/trainers/{tr['id']}", headers=oh)
        m2 = requests.get(f"{API}/members/{m['id']}", headers=oh).json()
        assert m2["trainer_id"] is None
        requests.delete(f"{API}/members/{m['id']}", headers=oh)


# ---------- Dashboard & Reports ----------
class TestDashboardReports:
    def test_dashboard_shape(self, oh):
        r = requests.get(f"{API}/dashboard/stats", headers=oh)
        assert r.status_code == 200
        d = r.json()
        for k in ["total_members", "active_members", "expired_members", "expiring_soon",
                  "fees_this_month", "total_trainers", "checkins_today", "recent_members", "expiring_list"]:
            assert k in d

    def test_reports(self, oh):
        for path in ["/reports/active-members", "/reports/expiring-members?days=30", "/reports/monthly-income?months=6"]:
            r = requests.get(f"{API}{path}", headers=oh)
            assert r.status_code == 200, path
        buckets = requests.get(f"{API}/reports/monthly-income?months=6", headers=oh).json()
        assert len(buckets) == 6
        assert "income" in buckets[0] and "month" in buckets[0]


# ---------- Users RBAC ----------
class TestUsers:
    def test_list_users_owner(self, oh):
        r = requests.get(f"{API}/users", headers=oh)
        assert r.status_code == 200

    def test_receptionist_forbidden(self, rh):
        r = requests.get(f"{API}/users", headers=rh)
        assert r.status_code == 403

    def test_create_and_cannot_delete_self(self, oh, owner_token):
        import jwt
        payload = jwt.decode(owner_token, options={"verify_signature": False})
        me_id = payload["sub"]
        r = requests.delete(f"{API}/users/{me_id}", headers=oh)
        assert r.status_code == 400

        new_user = {"name": "TEST_Admin", "email": "test_admin@ironfit.gym", "password": "TestPass@1", "role": "receptionist"}
        # ensure not existing
        r = requests.post(f"{API}/users", json=new_user, headers=oh)
        if r.status_code == 409:
            pass
        else:
            assert r.status_code == 201
            uid = r.json()["id"]
            r = requests.delete(f"{API}/users/{uid}", headers=oh)
            assert r.status_code == 200
