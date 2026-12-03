"""The web server. Start it from the backend folder:

    .venv\\Scripts\\python -m uvicorn app.main:app --port 8000
"""

import logging

import psycopg
from fastapi import Depends, FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.middleware.trustedhost import TrustedHostMiddleware

from . import admin, auth, claude_service, config, headers, limits, site, usage
from .schemas import AnalyzeRequest, AnalyzeResponse

# Online, the pages that describe the API are switched off.
HIDDEN = {"docs_url": None, "redoc_url": None, "openapi_url": None} if config.ONLINE_HOST else {}

app = FastAPI(title="The Tiebreaker", **HIDDEN)
# The last one added sees each request first.
app.add_middleware(limits.LimitBody)
app.add_middleware(TrustedHostMiddleware, allowed_hosts=config.ALLOWED_HOSTS)
app.middleware("http")(headers.add_security_headers)
app.include_router(auth.router)
app.include_router(admin.router)


@app.exception_handler(claude_service.AnalysisError)
def show_analysis_error(_: Request, error: claude_service.AnalysisError) -> JSONResponse:
    return JSONResponse({"detail": error.message}, status_code=error.status_code)


@app.exception_handler(psycopg.OperationalError)
def show_database_error(_: Request, error: psycopg.OperationalError) -> JSONResponse:
    logging.getLogger("uvicorn.error").error("Database problem: %s", type(error).__name__)
    message = "The database is waking up or can't be reached. Try again in a moment."
    return JSONResponse({"detail": message}, status_code=503)


@app.exception_handler(RequestValidationError)
def show_input_error(_: Request, error: RequestValidationError) -> JSONResponse:
    message = error.errors()[0]["msg"].removeprefix("Value error, ")
    return JSONResponse({"detail": message}, status_code=422)


@app.get("/api/health")
def health() -> dict:
    return {"ok": True, "has_key": bool(config.get_api_key())}


@app.post("/api/analyze")
def analyze(
    request: AnalyzeRequest, email: str = Depends(auth.require_user), client=Depends(claude_service.create_client)
) -> AnalyzeResponse:
    usage.reserve(email)
    return claude_service.analyze(request, client)


# Last, so that it doesn't hide the addresses above.
site.serve(app)
