"""Checks for running online: invitations, the secure cookie, the database and the built screen."""

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app import auth, config, database, site
from app.main import app

PASSWORD = "correct-horse-battery"


@pytest.fixture
def web(tmp_path, monkeypatch):
    monkeypatch.setattr(config, "DB_FILE", tmp_path / "test.db")
    monkeypatch.setattr(config, "get_admin_email", lambda: "boss@example.test")
    auth.failures.clear()
    return TestClient(app, base_url="http://localhost")


def sign_up(web, email):
    return web.post("/api/auth/signup", json={"email": email, "password": PASSWORD})


def test_only_invited_people_and_the_admin_can_sign_up(web, monkeypatch):
    monkeypatch.setattr(config, "get_invited_emails", lambda: {"friend@example.test"})
    refused = sign_up(web, "stranger@example.test")
    assert refused.status_code == 403
    assert "isn't invited" in refused.json()["detail"]
    assert sign_up(web, "Friend@Example.test").status_code == 201
    assert sign_up(web, "boss@example.test").status_code == 201


def test_an_empty_list_closes_sign_up_only_online(web, monkeypatch):
    assert sign_up(web, "anyone@example.test").status_code == 201
    monkeypatch.setattr(config, "ONLINE_HOST", "app.example.test")
    assert sign_up(web, "another@example.test").status_code == 403


def test_cookie_is_https_only_online(web, monkeypatch):
    assert "secure" not in sign_up(web, "a@example.test").headers["set-cookie"].lower()
    monkeypatch.setattr(config, "ONLINE_HOST", "app.example.test")
    assert "; secure" in sign_up(web, "boss@example.test").headers["set-cookie"].lower()


def test_invited_emails_are_tidied(monkeypatch):
    monkeypatch.setenv("INVITED_EMAILS", " One@Example.test, ,two@example.test,")
    assert config.get_invited_emails() == {"one@example.test", "two@example.test"}


def test_question_marks_are_translated_for_postgres():
    class Connection:
        def execute(self, query, values):
            return query, values

    assert database.Postgres(Connection()).execute("a = ? AND b > ?", (1, 2)) == ("a = %s AND b > %s", (1, 2))


def test_built_screen_is_served(tmp_path):
    (tmp_path / "index.html").write_text("<title>screen</title>")
    small = FastAPI()
    small.get("/api/health")(lambda: {"ok": True})
    site.serve(small, tmp_path)
    web = TestClient(small)
    assert "screen" in web.get("/").text
    assert web.get("/api/health").json() == {"ok": True}
