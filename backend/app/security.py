"""Password hashing and session tokens, using only the standard library."""

import hashlib
import hmac
import secrets
import threading

# Each check uses about 16 MB of memory, so only a few run at once.
_checks = threading.BoundedSemaphore(2)


def _scrypt(password: str, salt: bytes) -> bytes:
    with _checks:
        return hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1)


def hash_password(password: str) -> str:
    """Return "salt:hash". The password itself is never stored."""
    salt = secrets.token_bytes(16)
    return f"{salt.hex()}:{_scrypt(password, salt).hex()}"


def verify_password(password: str, stored: str) -> bool:
    salt, expected = stored.split(":")
    return hmac.compare_digest(_scrypt(password, bytes.fromhex(salt)).hex(), expected)


def new_token() -> str:
    return secrets.token_urlsafe(32)


def hash_token(token: str) -> str:
    """Only this is stored, so a copy of the database can't be used to sign in."""
    return hashlib.sha256(token.encode()).hexdigest()
