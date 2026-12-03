"""Settings for the backend. The API key is read from backend/.env."""

import os
from pathlib import Path

from dotenv import load_dotenv

ENV_FILE = Path(__file__).resolve().parent.parent / ".env"

MODEL = "claude-haiku-5-5"
MODEL_LABEL = "Claude Haiku 5.5"
MAX_TOKENS = 16000
EFFORT = "medium"

# Accounts and sign-in sessions.
DB_FILE = ENV_FILE.parent / "tiebreaker.db"
SESSION_DAYS = 7

# Only requests addressed to this computer are accepted.
ALLOWED_HOSTS = ["localhost", "127.0.0.1"]


def get_api_key() -> str:
    """Return the Anthropic API key, or an empty string if none is set.

    The .env file is re-read each time, so adding a key needs no restart.
    """
    load_dotenv(ENV_FILE)
    return os.environ.get("ANTHROPIC_API_KEY", "").strip()


def get_admin_email() -> str:
    """The account with this email is the admin. Empty means there is no admin."""
    load_dotenv(ENV_FILE)
    return os.environ.get("ADMIN_EMAIL", "").strip().lower()
