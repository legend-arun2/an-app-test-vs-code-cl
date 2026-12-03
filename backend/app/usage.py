"""Counts paid AI analyses, so each day has a limit per person and in total."""

import threading
from datetime import datetime, timezone

from fastapi import HTTPException

from . import config
from .database import connect

# One backend runs at a time, so this stops two requests taking the same last place.
_lock = threading.Lock()


def today() -> str:
    return datetime.now(timezone.utc).date().isoformat()


def reserve(email: str) -> None:
    """Count one analysis, or refuse it if today's limit is used up."""
    day = today()
    with _lock, connect() as db:
        db.execute("DELETE FROM analyses WHERE day < ?", (day,))
        total = db.execute("SELECT COALESCE(SUM(used), 0) FROM analyses WHERE day = ?", (day,)).fetchone()[0]
        row = db.execute("SELECT used FROM analyses WHERE day = ? AND email = ?", (day, email)).fetchone()
        if row and row[0] >= config.USER_DAILY_ANALYSES:
            raise HTTPException(429, "You've used today's AI analyses. Try again tomorrow (the day changes at 00:00 UTC).")
        if total >= config.TOTAL_DAILY_ANALYSES:
            raise HTTPException(429, "The app has reached today's AI limit. Try again tomorrow (the day changes at 00:00 UTC).")
        db.execute(
            "INSERT INTO analyses (day, email, used) VALUES (?, ?, 1) "
            "ON CONFLICT (day, email) DO UPDATE SET used = analyses.used + 1",
            (day, email),
        )
