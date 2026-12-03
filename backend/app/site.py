"""Serves the built screen, so the whole app is one website when it is online."""

from pathlib import Path

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

BUILD_DIR = Path(__file__).resolve().parents[2] / "frontend" / "dist"


def serve(app: FastAPI, folder: Path = BUILD_DIR) -> None:
    """Call after the /api addresses are added. Does nothing if the screen hasn't been built."""
    if folder.is_dir():
        app.mount("/", StaticFiles(directory=folder, html=True), name="screen")
