"""Admin tests. They use a throwaway database."""

import pytest
from fastapi.testclient import TestClient

from app import auth, config
from app.main import app

ADMIN = {"email": "boss@example.test", "password": "correct-horse-battery"}
OTHER = {"email": "person@example.test", "password": "another-long-password"}


@pytest.fixture
def site(tmp_path, monkeypatch):
    """Returns a maker of separate browsers, one per person."""
    monkeypatch.setattr(config, "DB_FILE", tmp_path / "test.db")
    monkeypatch.setattr(config, "get_admin_email", lambda: ADMIN["email"])
    auth.failures.clear()

    def browser(account=None):
        web = TestClient(app, base_url="http://localhost")
        if account:
            assert web.post("/api/auth/signup", json=account).status_code == 201
        return web

    return browser


def test_only_the_admin_gets_in(site):
    for web in (site(), site(OTHER)):
        assert web.get("/api/admin/users").status_code == 403
        assert web.delete("/api/admin/users/1").status_code == 403


def test_nobody_is_admin_when_none_is_named(site, monkeypatch):
    monkeypatch.setattr(config, "get_admin_email", lambda: "")
    assert site(ADMIN).get("/api/admin/users").status_code == 403


def test_admin_lists_emails_without_passwords(site):
    admin = site(ADMIN)
    site(OTHER)
    rows = admin.get("/api/admin/users").json()
    assert [(r["email"], r["is_admin"]) for r in rows] == [(ADMIN["email"], True), (OTHER["email"], False)]
    assert all(set(r) == {"id", "email", "is_admin"} for r in rows)
    assert admin.get("/api/auth/me").json()["is_admin"] is True


def test_admin_deletes_an_account_and_signs_it_out(site):
    admin, other = site(ADMIN), site(OTHER)
    ids = {r["email"]: r["id"] for r in admin.get("/api/admin/users").json()}

    assert admin.delete(f"/api/admin/users/{ids[OTHER['email']]}").status_code == 204
    assert other.get("/api/auth/me").json()["email"] is None
    assert other.post("/api/auth/login", json=OTHER).status_code == 401
    assert admin.delete(f"/api/admin/users/{ids[OTHER['email']]}").status_code == 404
    assert admin.delete(f"/api/admin/users/{ids[ADMIN['email']]}").status_code == 400
