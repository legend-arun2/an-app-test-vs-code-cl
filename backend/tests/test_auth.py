"""Sign-in tests. They use a throwaway database and never call Claude."""

import pytest
from fastapi.testclient import TestClient

from app import auth, claude_service, config, users
from app.main import app

ACCOUNT = {"email": "Person@Example.test", "password": "correct-horse-battery"}
REQUEST = {"decision": "Rent or buy?"}


@pytest.fixture
def web(tmp_path, monkeypatch):
    monkeypatch.setattr(config, "DB_FILE", tmp_path / "test.db")
    auth.failures.clear()
    yield TestClient(app, base_url="http://localhost")
    app.dependency_overrides.clear()


def test_sign_up_log_out_and_log_in(web):
    created = web.post("/api/auth/signup", json=ACCOUNT)
    assert created.status_code == 201
    cookie = created.headers["set-cookie"].lower()
    assert "httponly" in cookie and "samesite=strict" in cookie
    assert web.get("/api/auth/me").json()["email"] == "person@example.test"

    assert web.post("/api/auth/logout").status_code == 204
    assert web.get("/api/auth/me").json()["email"] is None

    assert web.post("/api/auth/login", json=ACCOUNT).status_code == 200
    assert web.get("/api/auth/me").json()["email"] == "person@example.test"


def test_password_is_not_stored(web):
    web.post("/api/auth/signup", json=ACCOUNT)
    assert ACCOUNT["password"] not in users.find_user("person@example.test")[1]
    assert ACCOUNT["password"].encode() not in config.DB_FILE.read_bytes()


@pytest.mark.parametrize(
    "changes, message",
    [({"email": "nope"}, "valid email"), ({"password": "short"}, "at least 8"), ({"password": "x" * 200}, "under 129")],
)
def test_bad_details_are_explained(web, changes, message):
    response = web.post("/api/auth/signup", json={**ACCOUNT, **changes})
    assert response.status_code == 422
    assert message in response.json()["detail"]


def test_email_can_only_be_used_once(web):
    web.post("/api/auth/signup", json=ACCOUNT)
    assert web.post("/api/auth/signup", json=ACCOUNT).status_code == 409


def test_wrong_details_look_the_same_and_get_blocked(web):
    web.post("/api/auth/signup", json=ACCOUNT)
    wrong = {**ACCOUNT, "password": "not-the-password"}
    unknown = web.post("/api/auth/login", json={**wrong, "email": "nobody@example.test"})
    for _ in range(auth.MAX_FAILURES):
        response = web.post("/api/auth/login", json=wrong)
        assert response.status_code == 401
        assert response.json() == unknown.json()
    assert web.post("/api/auth/login", json=ACCOUNT).status_code == 429


def test_session_expires(web, monkeypatch):
    monkeypatch.setattr(config, "SESSION_DAYS", 0)
    web.post("/api/auth/signup", json=ACCOUNT)
    assert web.get("/api/auth/me").json()["email"] is None


def test_analysis_needs_a_signed_in_user(web):
    def no_claude():
        raise claude_service.AnalysisError("reached Claude", 418)

    app.dependency_overrides[claude_service.create_client] = no_claude
    refused = web.post("/api/analyze", json=REQUEST)
    assert refused.status_code == 401
    assert "Log in" in refused.json()["detail"]

    web.post("/api/auth/signup", json=ACCOUNT)
    assert web.post("/api/analyze", json=REQUEST).status_code == 418
