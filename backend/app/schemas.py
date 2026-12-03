"""The shape of what the screen sends and what Claude must send back."""

import re
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

MAX_OPTIONS = 5
MIN_PASSWORD = 8
MAX_PASSWORD = 128


class Credentials(BaseModel):
    """What someone types to log in."""

    email: str
    password: str

    @field_validator("email")
    @classmethod
    def email_usable(cls, value: str) -> str:
        value = value.strip().lower()
        if len(value) > 254 or not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", value):
            raise ValueError("Enter a valid email address.")
        return value

    @field_validator("password")
    @classmethod
    def password_not_huge(cls, value: str) -> str:
        if len(value) > MAX_PASSWORD:
            raise ValueError(f"Keep the password under {MAX_PASSWORD + 1} characters.")
        return value


class SignUp(Credentials):
    """A new account. Only here is a minimum password length required."""

    @field_validator("password")
    @classmethod
    def password_long_enough(cls, value: str) -> str:
        if len(value) < MIN_PASSWORD:
            raise ValueError(f"Use a password of at least {MIN_PASSWORD} characters.")
        return value


class Account(BaseModel):
    email: str
    is_admin: bool = False


class ListedAccount(Account):
    """One row of the admin page. Never add the password hash here."""

    id: int


class AnalyzeRequest(BaseModel):
    """A decision typed in by the user."""

    decision: str = Field(max_length=500)
    options: list[str] = Field(default_factory=list, max_length=MAX_OPTIONS)
    context: str = Field(default="", max_length=4000)

    @field_validator("decision")
    @classmethod
    def decision_not_blank(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Describe your decision first.")
        return value

    @field_validator("options")
    @classmethod
    def options_usable(cls, value: list[str]) -> list[str]:
        names = [name.strip() for name in value if name.strip()]
        if len(names) == 1:
            raise ValueError("Add a second option, or remove it and let the AI suggest some.")
        if len({name.casefold() for name in names}) != len(names):
            raise ValueError("Two options have the same name. Make each one different.")
        if any(len(name) > 200 for name in names):
            raise ValueError("Keep each option under 200 characters.")
        return names


class StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid")


class Criterion(StrictModel):
    name: str
    weight: Literal[1, 2, 3, 4, 5]


class Option(StrictModel):
    name: str
    scores: list[int]
    pros: list[str]
    cons: list[str]
    strengths: list[str]
    weaknesses: list[str]
    opportunities: list[str]
    threats: list[str]


class Analysis(StrictModel):
    """Claude's answer."""

    summary: str
    criteria: list[Criterion]
    options: list[Option]
    question: str


class AnalyzeResponse(Analysis):
    source: str
