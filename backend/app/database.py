"""The database connection: SQLite on your computer, Postgres (Neon) when DATABASE_URL is set."""

import sqlite3
import threading
from contextlib import contextmanager

import psycopg

from . import config

# {id} differs between the two databases. DOUBLE PRECISION keeps expiry times exact in Postgres.
TABLES = (
    """
    CREATE TABLE IF NOT EXISTS users (
        id {id},
        email TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS sessions (
        token TEXT PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id),
        expires DOUBLE PRECISION NOT NULL
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS analyses (
        day TEXT NOT NULL,
        email TEXT NOT NULL,
        used INTEGER NOT NULL,
        PRIMARY KEY (day, email)
    )
    """,
)
SQLITE_ID = "INTEGER PRIMARY KEY"
POSTGRES_ID = "INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY"

# Raised by either database when something unique, such as an email, is already taken.
DuplicateError = (sqlite3.IntegrityError, psycopg.IntegrityError)

_setup_lock = threading.Lock()
_ready_url = ""


class Postgres:
    """Lets queries written with "?" run on Postgres, which expects "%s"."""

    def __init__(self, connection):
        self.connection = connection

    def execute(self, query: str, values: tuple = ()):
        return self.connection.execute(query.replace("?", "%s"), values)


def _create_tables(db, id_column: str) -> None:
    for table in TABLES:
        db.execute(table.format(id=id_column))


@contextmanager
def connect():
    """Open the database, save changes if nothing went wrong, and close it."""
    url = config.get_database_url()
    if url:
        with _postgres(url) as db:
            yield db
        return

    db = sqlite3.connect(config.DB_FILE)
    try:
        _create_tables(db, SQLITE_ID)
        with db:
            yield db
    finally:
        db.close()


@contextmanager
def _postgres(url: str):
    global _ready_url
    # prepare_threshold=None suits Neon's pooled connections.
    with psycopg.connect(url, prepare_threshold=None, connect_timeout=15) as connection:
        db = Postgres(connection)
        # Tables only need checking once each time the backend runs.
        with _setup_lock:
            if _ready_url != url:
                _create_tables(db, POSTGRES_ID)
                connection.commit()
                _ready_url = url
        yield db
