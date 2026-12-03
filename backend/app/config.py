"""Settings for the backend, read from backend/.env or from the hosting service's settings."""

import os
from pathlib import Path

from dotenv import dotenv_values

ENV_FILE = Path(__file__).resolve().parent.parent / ".env"

MODEL = "claude-haiku-5-5"
MODEL_LABEL = "Claude Haiku 5.5"
MAX_TOKENS = 16000
EFFORT = "medium"

# Paid AI analyses allowed each day (UTC), so nobody can run up the bill.
USER_DAILY_ANALYSES = 10
TOTAL_DAILY_ANALYSES = 30

# Accounts and sign-in sessions.
DB_FILE = ENV_FILE.parent / "tiebreaker.db"
SESSION_DAYS = 7

# Render sets this to the site's address. It is empty on your computer.
ONLINE_HOST = os.environ.get("RENDER_EXTERNAL_HOSTNAME", "").strip()

# Only requests addressed to this computer, or to the site's own address, are accepted.
ALLOWED_HOSTS = ["localhost", "127.0.0.1", *([ONLINE_HOST] if ONLINE_HOST else [])]


def _setting(name: str) -> str:
    """Read from backend/.env each time, so changes need no restart. Online there is no such file."""
    return (dotenv_values(ENV_FILE).get(name) or os.environ.get(name, "")).strip()


def get_api_key() -> str:
    """Return the Anthropic API key, or an empty string if none is set."""
    return _setting("ANTHROPIC_API_KEY")


def get_admin_email() -> str:
    """The account with this email is the admin. Empty means there is no admin."""
    return _setting("ADMIN_EMAIL").lower()


def get_database_url() -> str:
    """The address of a Postgres database. Empty means use the SQLite file."""
    return _setting("DATABASE_URL")


def get_invited_emails() -> set[str]:
    """Emails allowed to create an account, separated by commas in INVITED_EMAILS."""
    emails = _setting("INVITED_EMAILS").split(",")
    return {email.strip().lower() for email in emails if email.strip()}
