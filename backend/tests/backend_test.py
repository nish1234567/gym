"""Iron Vault Gym backend integration tests - CMS + Auth + Media + Inquiries."""
import os
import io
import pytest
import requests
from PIL import Image

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL") or open("/app/frontend/.env").read().split("REACT_APP_BACKEND_URL=")[1].split("\n")[0].strip()
BASE_URL = BASE_URL.rstrip("/")
API = f"{BASE_URL}/api"

SUPER = {"email": "superadmin@ironvault.gym", "password": "IronVault#Super2026"}
ADMIN = {"email": "admin@ironvault.gym", "password": "IronVault#Admin2026"}


# ---- fixtures ----
@pytest.fixture(scope="session")
def super_token():
    r = requests.post(f"{API}/auth/login", json=SUPER, timeout=15)
    assert r.status_code == 200, r.text
    return r.json()["token"]


@pytest.fixture(scope="session")
def admin_token():
    r = requests.post(f"{API}/auth/login", json=ADMIN, timeout=15)
    assert r.status_code == 200, r.text
    return r.json()["token"]


def h(tok):
    return {"Authorization": f"Bearer {tok}"}


# ---- Auth ----
class TestAuth:
    def test_login_superadmin(self):
        r = requests.post(f"{API}/auth/login", json=SUPER, timeout=15)
        assert r.status_code == 200
        d = r.json()
        assert "token" in d and d["user"]["role"] == "superadmin"
        assert d["user"]["email"] == SUPER["email"]

    def test_login_admin(self):
        r = requests.post(f"{API}/auth/login", json=ADMIN, timeout=15)
        assert r.status_code == 200
        assert r.json()["user"]["role"] == "admin"

    def test_login_bad_password(self):
        r = requests.post(f"{API}/auth/login", json={**SUPER, "password": "wrong"}, timeout=15)
        assert r.status_code == 401

    def test_me_ok(self, admin_token):
        r = requests.get(f"{API}/auth/me", headers=h(admin_token), timeout=15)
        assert r.status_code == 200
        assert r.json()["email"] == ADMIN["email"]

    def test_me_no_token(self):
        r = requests.get(f"{API}/auth/me", timeout=15)
        assert r.status_code == 401


# ---- Public content ----
class TestPublicContent:
    def test_all_content(self):
        r = requests.get(f"{API}/content/all", timeout=15)
        assert r.status_code == 200
        d = r.json()
        for k in ("facilities", "classes", "trainers", "tiers", "testimonials", "settings"):
            assert k in d, f"missing {k}"
        for k in ("facilities", "classes", "trainers", "tiers", "testimonials"):
            assert len(d[k]) > 0, f"{k} empty"

    def test_settings_defaults(self):
        r = requests.get(f"{API}/content/settings", timeout=15)
        assert r.status_code == 200
        d = r.json()
        for k in ("brand_name", "hero_title_1", "address_line1", "phone", "email", "hours_weekday"):
            assert k in d and d[k]

    @pytest.mark.parametrize("name", ["facilities", "classes", "trainers", "tiers", "testimonials"])
    def test_list_sorted(self, name):
        r = requests.get(f"{API}/content/{name}", timeout=15)
        assert r.status_code == 200
        items = r.json()
        assert isinstance(items, list) and len(items) > 0
        orders = [i.get("order", 0) for i in items]
        assert orders == sorted(orders)


# ---- CMS CRUD ----
class TestTrainersCRUD:
    def test_create_requires_auth(self):
        r = requests.post(f"{API}/admin/trainers",
                          json={"name": "X", "role": "R", "credentials": "C"}, timeout=15)
        assert r.status_code == 401

    def test_full_crud(self, admin_token):
        payload = {"name": "TEST_Coach", "role": "Test Role", "credentials": "TEST", "order": 99}
        r = requests.post(f"{API}/admin/trainers", json=payload, headers=h(admin_token), timeout=15)
        assert r.status_code == 201, r.text
        tid = r.json()["id"]
        assert r.json()["name"] == "TEST_Coach"

        # verify via public list
        r = requests.get(f"{API}/content/trainers", timeout=15)
        assert any(t["id"] == tid for t in r.json())

        # update
        payload2 = {**payload, "name": "TEST_Coach_Updated"}
        r = requests.put(f"{API}/admin/trainers/{tid}", json=payload2, headers=h(admin_token), timeout=15)
        assert r.status_code == 200
        assert r.json()["name"] == "TEST_Coach_Updated"

        # delete
        r = requests.delete(f"{API}/admin/trainers/{tid}", headers=h(admin_token), timeout=15)
        assert r.status_code == 200

        # verify gone
        r = requests.get(f"{API}/content/trainers", timeout=15)
        assert not any(t["id"] == tid for t in r.json())


# ---- Media ----
class TestMedia:
    def test_upload_optimises_large_image(self, admin_token):
        img = Image.new("RGB", (2500, 2000), color=(80, 120, 200))
        buf = io.BytesIO()
        img.save(buf, "JPEG", quality=95)
        raw = buf.getvalue()

        files = {"file": ("big.jpg", raw, "image/jpeg")}
        r = requests.post(f"{API}/admin/media", files=files, headers=h(admin_token), timeout=30)
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["width"] <= 1920 and d["height"] <= 1920
        assert d["width"] == 1920  # long side capped
        assert d["size_bytes"] < len(raw)
        assert d["url"].startswith("/api/media/")

        # public GET works
        r2 = requests.get(f"{BASE_URL}{d['url']}", timeout=15)
        assert r2.status_code == 200

        # delete cleanup
        rd = requests.delete(f"{API}/admin/media/{d['id']}", headers=h(admin_token), timeout=15)
        assert rd.status_code == 200

    def test_upload_non_image(self, admin_token):
        files = {"file": ("x.txt", b"hello world", "text/plain")}
        r = requests.post(f"{API}/admin/media", files=files, headers=h(admin_token), timeout=15)
        assert r.status_code == 400

    def test_upload_requires_auth(self):
        files = {"file": ("x.jpg", b"nope", "image/jpeg")}
        r = requests.post(f"{API}/admin/media", files=files, timeout=15)
        assert r.status_code == 401


# ---- Settings ----
class TestSettings:
    def test_update_and_restore(self, admin_token):
        orig = requests.get(f"{API}/content/settings", timeout=15).json()
        modified = {**orig, "brand_name": "TEST_Brand", "phone": "+1 (555) TEST-000"}
        r = requests.put(f"{API}/admin/settings", json=modified, headers=h(admin_token), timeout=15)
        assert r.status_code == 200
        got = requests.get(f"{API}/content/settings", timeout=15).json()
        assert got["brand_name"] == "TEST_Brand"
        assert got["phone"] == "+1 (555) TEST-000"
        # restore
        r = requests.put(f"{API}/admin/settings", json=orig, headers=h(admin_token), timeout=15)
        assert r.status_code == 200
        restored = requests.get(f"{API}/content/settings", timeout=15).json()
        assert restored["brand_name"] == orig["brand_name"]


# ---- Users (superadmin) ----
class TestUsers:
    def test_admin_cannot_list_users(self, admin_token):
        r = requests.get(f"{API}/admin/users", headers=h(admin_token), timeout=15)
        assert r.status_code == 403

    def test_superadmin_lists_users(self, super_token):
        r = requests.get(f"{API}/admin/users", headers=h(super_token), timeout=15)
        assert r.status_code == 200
        assert isinstance(r.json(), list) and len(r.json()) >= 2

    def test_create_and_delete_user(self, super_token):
        payload = {"email": "test_new@ironvault.gym", "password": "TestPass123", "name": "Test User", "role": "admin"}
        # cleanup if exists
        rl = requests.get(f"{API}/admin/users", headers=h(super_token), timeout=15).json()
        for u in rl:
            if u["email"] == payload["email"]:
                requests.delete(f"{API}/admin/users/{u['id']}", headers=h(super_token), timeout=15)

        r = requests.post(f"{API}/admin/users", json=payload, headers=h(super_token), timeout=15)
        assert r.status_code == 201, r.text
        uid = r.json()["id"]
        r = requests.delete(f"{API}/admin/users/{uid}", headers=h(super_token), timeout=15)
        assert r.status_code == 200

    def test_cannot_delete_self(self, super_token):
        me = requests.get(f"{API}/auth/me", headers=h(super_token), timeout=15).json()
        r = requests.delete(f"{API}/admin/users/{me['id']}", headers=h(super_token), timeout=15)
        assert r.status_code == 400


# ---- Inquiries ----
class TestInquiries:
    def test_full_flow(self, admin_token):
        payload = {"name": "TEST User", "email": "test_inq@example.com", "phone": "1234567",
                   "interest": "tour", "message": "test"}
        r = requests.post(f"{API}/inquiries", json=payload, timeout=15)
        assert r.status_code == 201
        iid = r.json()["id"]

        r = requests.get(f"{API}/admin/inquiries", headers=h(admin_token), timeout=15)
        assert r.status_code == 200
        assert any(i["id"] == iid for i in r.json())

        r = requests.patch(f"{API}/admin/inquiries/{iid}", json={"status": "contacted"},
                           headers=h(admin_token), timeout=15)
        assert r.status_code == 200

        r = requests.get(f"{API}/admin/inquiries", headers=h(admin_token), timeout=15)
        got = [i for i in r.json() if i["id"] == iid][0]
        assert got["status"] == "contacted"

        r = requests.delete(f"{API}/admin/inquiries/{iid}", headers=h(admin_token), timeout=15)
        assert r.status_code == 200
