"""The admin page's addresses: list accounts and delete them."""

from fastapi import APIRouter, Depends, HTTPException

from . import auth, users
from .schemas import ListedAccount

# Every address here is refused unless the admin is signed in.
router = APIRouter(prefix="/api/admin", dependencies=[Depends(auth.require_admin)])


def listed() -> list[ListedAccount]:
    return [ListedAccount(id=i, email=email, is_admin=auth.is_admin(email)) for i, email in users.list_users()]


@router.get("/users")
def list_accounts() -> list[ListedAccount]:
    return listed()


@router.delete("/users/{user_id}", status_code=204)
def delete_account(user_id: int) -> None:
    target = next((a for a in listed() if a.id == user_id), None)
    if not target:
        raise HTTPException(404, "That account no longer exists.")
    if target.is_admin:
        raise HTTPException(400, "The admin account can't be deleted here.")
    users.delete_user(user_id)
