"""Daily analysis limits, request size, login throttling, browser headers and error messages."""

import anthropic
import httpx2
import psycopg
import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient

from app import auth, config, limits, usage, users
from app.main import app

from .test_api import REQUEST, FakeClient, reply, use


@pytest.fixture
def web():
    app.dependency_overrides[auth.require_user] = lambda: "tester@example.test"
    yield TestClient(app, base_url="http://localhost")
    app.dependency_overrides.clear()


def test_each_person_has_a_daily_limit(web, monkeypatch):
    monkeypatch.setattr(config, "USER_DAILY_ANALYSES", 2)
    use(FakeClient(reply()))
    assert [web.post("/api/analyze", json=REQUEST).status_code for _ in range(3)] == [200, 200, 429]
    usage.reserve("someone-else@example.test")


def test_there_is_a_total_daily_limit(monkeypatch):
    monkeypatch.setattr(config, "TOTAL_DAILY_ANALYSES", 2)
    usage.reserve("a@example.test")
    usage.reserve("b@example.test")
    with pytest.raises(HTTPException) as refused:
        usage.reserve("c@example.test")
    assert "app has reached" in refused.value.detail


def test_the_limit_starts_again_the_next_day(monkeypatch):
    monkeypatch.setattr(config, "USER_DAILY_ANALYSES", 1)
    monkeypatch.setattr(usage, "today", lambda: "2030-01-01")
    usage.reserve("a@example.test")
    monkeypatch.setattr(usage, "today", lambda: "2030-01-02")
    usage.reserve("a@example.test")


def test_bad_input_is_not_counted(web, monkeypatch):
    monkeypatch.setattr(config, "USER_DAILY_ANALYSES", 1)
    use(FakeClient(reply()))
    assert web.post("/api/analyze", json={"decision": " "}).status_code == 422
    assert web.post("/api/analyze", json=REQUEST).status_code == 200


def test_huge_requests_are_refused(web):
    huge = "x" * (limits.MAX_BODY_BYTES + 1)
    assert web.post("/api/auth/login", content=huge).status_code == 413
    pieces = (b"x" * 1000 for _ in range(100))  # sent without saying how long it is
    assert web.post("/api/auth/login", content=pieces).status_code == 413


def test_the_longest_real_request_still_fits(web):
    use(FakeClient(reply()))
    longest = {"decision": "\u00e9" * 500, "options": ["Rent", "Buy"], "context": "\U0001F600" * 4000}
    assert web.post("/api/analyze", json=longest).status_code == 200


def test_tries_are_counted_before_the_password_is_checked(web, monkeypatch):
    seen = []
    monkeypatch.setattr(users, "find_user", lambda email: seen.append(len(auth.failures[email])))
    web.post("/api/auth/login", json={"email": "a@example.test", "password": "wrong"})
    assert seen == [1]


def test_trying_many_emails_is_slowed_down(monkeypatch):
    monkeypatch.setattr(auth, "MAX_PER_MINUTE", 3)
    for n in range(3):
        auth.count_attempt(f"{n}@example.test", 1000.0)
    with pytest.raises(HTTPException):
        auth.count_attempt("next@example.test", 1001.0)
    auth.count_attempt("next@example.test", 1061.0)


def test_pages_carry_security_headers(web, monkeypatch):
    headers = web.get("/api/health").headers
    assert headers["x-frame-options"] == "DENY"
    assert "frame-ancestors 'none'" in headers["content-security-policy"]
    assert "strict-transport-security" not in headers
    monkeypatch.setattr(config, "ONLINE_HOST", "app.example.test")
    assert "strict-transport-security" in web.get("/api/health").headers


def test_database_trouble_is_explained(web, monkeypatch):
    def asleep(*_):
        raise psycopg.OperationalError("secret details")

    monkeypatch.setattr(users, "find_user", asleep)
    response = web.post("/api/auth/login", json={"email": "a@example.test", "password": "x"})
    assert response.status_code == 503
    assert "database" in response.json()["detail"]
    assert "secret" not in response.text


def test_claude_error_details_stay_on_the_server(web):
    request = httpx2.Request("POST", "https://api.anthropic.com/v1/messages")
    error = anthropic.InternalServerError("internal detail", response=httpx2.Response(500, request=request), body=None)
    use(FakeClient(error=error))
    assert "internal detail" not in web.post("/api/analyze", json=REQUEST).text
    use(FakeClient(error=anthropic.APITimeoutError(request=request)))
    assert "too long" in web.post("/api/analyze", json=REQUEST).json()["detail"]


def test_a_changed_env_file_needs_no_restart():
    config.ENV_FILE.write_text("ANTHROPIC_API_KEY=\n")
    assert config.get_api_key() == ""
    config.ENV_FILE.write_text("ANTHROPIC_API_KEY=made-up-value\n")
    assert config.get_api_key() == "made-up-value"
