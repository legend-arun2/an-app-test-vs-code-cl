"""Accounts and sign-in sessions, kept in a small SQLite file."""

import sqlite3
from contextlib import contextmanager

from . import config

SCHEMA = """
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    expires REAL NOT NULL
);
"""


@contextmanager
def connect():
    """Open the database, save changes if nothing went wrong, and close it."""
    db = sqlite3.connect(config.DB_FILE)
    try:
        db.executescript(SCHEMA)
        with db:
            yield db
    finally:
        db.close()


def create_user(email: str, password_hash: str) -> int | None:
    """Return the new account's id, or None if the email is taken."""
    try:
        with connect() as db:
            return db.execute("INSERT INTO users (email, password) VALUES (?, ?)", (email, password_hash)).lastrowid
    except sqlite3.IntegrityError:
        return None


def find_user(email: str) -> tuple[int, str] | None:
    """Return (id, password hash)."""
    with connect() as db:
        return db.execute("SELECT id, password FROM users WHERE email = ?", (email,)).fetchone()


def list_users() -> list[tuple[int, str]]:
    """Return (id, email) for every account. Password hashes stay in the database."""
    with connect() as db:
        return db.execute("SELECT id, email FROM users ORDER BY email").fetchall()


def delete_user(user_id: int) -> None:
    """Remove an account and sign it out everywhere."""
    with connect() as db:
        db.execute("DELETE FROM sessions WHERE user_id = ?", (user_id,))
        db.execute("DELETE FROM users WHERE id = ?", (user_id,))


def create_session(user_id: int, token_hash: str, now: float, expires: float) -> None:
    with connect() as db:
        db.execute("DELETE FROM sessions WHERE expires <= ?", (now,))
        db.execute("INSERT INTO sessions (token, user_id, expires) VALUES (?, ?, ?)", (token_hash, user_id, expires))


def session_email(token_hash: str, now: float) -> str | None:
    with connect() as db:
        row = db.execute(
            "SELECT email FROM users JOIN sessions ON sessions.user_id = users.id WHERE token = ? AND expires > ?",
            (token_hash, now),
        ).fetchone()
    return row[0] if row else None


def delete_session(token_hash: str) -> None:
    with connect() as db:
        db.execute("DELETE FROM sessions WHERE token = ?", (token_hash,))
