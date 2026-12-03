"""Sign up, log in, log out, and the check that protects AI analysis."""

import threading
import time

from fastapi import APIRouter, HTTPException, Request, Response

from . import config, security, users
from .schemas import Account, Credentials, SignUp

COOKIE = "tiebreaker_session"
MAX_FAILURES = 5
LOCK_SECONDS = 15 * 60
# Across all emails, to slow down someone trying one password on many accounts.
MAX_PER_MINUTE = 30

router = APIRouter(prefix="/api/auth")

# Times of recent wrong passwords for each email. Cleared when the backend restarts.
failures: dict[str, list[float]] = {}
failures_lock = threading.Lock()

# Checked when an email is unknown, so both mistakes take the same time.
UNKNOWN_USER_HASH = security.hash_password(security.new_token())


def signed_in_email(request: Request) -> str | None:
    token = request.cookies.get(COOKIE)
    return users.session_email(security.hash_token(token), time.time()) if token else None


def require_user(request: Request) -> str:
    email = signed_in_email(request)
    if not email:
        raise HTTPException(401, "Log in to use AI analysis.")
    return email


def is_admin(email: str | None) -> bool:
    return bool(email) and email == config.get_admin_email()


def account(email: str) -> Account:
    return Account(email=email, is_admin=is_admin(email))


def require_admin(request: Request) -> str:
    email = signed_in_email(request)
    if not is_admin(email):
        raise HTTPException(403, "Only the admin can do this.")
    return email


def may_sign_up(email: str) -> bool:
    """Online, only invited people and the admin. On your computer, anyone unless a list is set."""
    invited = config.get_invited_emails()
    if not invited and not config.ONLINE_HOST:
        return True
    return email in invited or is_admin(email)


def start_session(response: Response, user_id: int) -> None:
    token = security.new_token()
    now = time.time()
    seconds = config.SESSION_DAYS * 24 * 60 * 60
    users.create_session(user_id, security.hash_token(token), now, now + seconds)
    # Page scripts can't read this cookie, and other websites can't send it.
    # Online the site uses https, so the cookie is never sent without it.
    response.set_cookie(COOKIE, token, max_age=seconds, httponly=True, samesite="strict",
                        secure=bool(config.ONLINE_HOST))


def count_attempt(email: str, now: float) -> None:
    """Count a try before the password is checked, so tries sent together can't slip past the limit."""
    with failures_lock:
        for key, times in list(failures.items()):
            failures[key] = [t for t in times if now - t < LOCK_SECONDS]
            if not failures[key]:
                del failures[key]
        if len(failures.get(email, [])) >= MAX_FAILURES:
            raise HTTPException(429, "Too many wrong passwords. Try again in 15 minutes.")
        if sum(now - t < 60 for times in failures.values() for t in times) >= MAX_PER_MINUTE:
            raise HTTPException(429, "Too many log-in attempts right now. Try again in a minute.")
        failures.setdefault(email, []).append(now)


@router.post("/signup", status_code=201)
def sign_up(details: SignUp, response: Response) -> Account:
    if not may_sign_up(details.email):
        raise HTTPException(403, "This email isn't invited. Ask the owner of the app to add it.")
    user_id = users.create_user(details.email, security.hash_password(details.password))
    if user_id is None:
        raise HTTPException(409, "An account with this email already exists.")
    start_session(response, user_id)
    return account(details.email)


@router.post("/login")
def log_in(details: Credentials, response: Response) -> Account:
    count_attempt(details.email, time.time())

    user = users.find_user(details.email)
    correct = security.verify_password(details.password, user[1] if user else UNKNOWN_USER_HASH)
    if not user or not correct:
        raise HTTPException(401, "Wrong email or password.")

    with failures_lock:
        failures.pop(details.email, None)
    start_session(response, user[0])
    return account(details.email)


@router.post("/logout", status_code=204)
def log_out(request: Request, response: Response) -> None:
    token = request.cookies.get(COOKIE)
    if token:
        users.delete_session(security.hash_token(token))
    response.delete_cookie(COOKIE)


@router.get("/me")
def me(request: Request) -> dict:
    email = signed_in_email(request)
    return {"email": email, "is_admin": is_admin(email)}
