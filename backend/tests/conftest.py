"""Keeps the tests away from your real settings, such as a DATABASE_URL in backend/.env."""

import pytest

from app import auth, config


@pytest.fixture(autouse=True)
def own_settings(tmp_path, monkeypatch):
    monkeypatch.setattr(config, "ENV_FILE", tmp_path / "no.env")
    monkeypatch.setattr(config, "DB_FILE", tmp_path / "own.db")
    auth.failures.clear()
    monkeypatch.setattr(config, "ONLINE_HOST", "")
    for name in ("DATABASE_URL", "INVITED_EMAILS", "ADMIN_EMAIL"):
        monkeypatch.delenv(name, raising=False)
