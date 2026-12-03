"""The web server. Start it from the backend folder:

    .venv\\Scripts\\python -m uvicorn app.main:app --port 8000
"""

from fastapi import Depends, FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.middleware.trustedhost import TrustedHostMiddleware

from . import admin, auth, claude_service, config, site
from .schemas import AnalyzeRequest, AnalyzeResponse

app = FastAPI(title="The Tiebreaker")
app.add_middleware(TrustedHostMiddleware, allowed_hosts=config.ALLOWED_HOSTS)
app.include_router(auth.router)
app.include_router(admin.router)


@app.exception_handler(claude_service.AnalysisError)
def show_analysis_error(_: Request, error: claude_service.AnalysisError) -> JSONResponse:
    return JSONResponse({"detail": error.message}, status_code=error.status_code)


@app.exception_handler(RequestValidationError)
def show_input_error(_: Request, error: RequestValidationError) -> JSONResponse:
    message = error.errors()[0]["msg"].removeprefix("Value error, ")
    return JSONResponse({"detail": message}, status_code=422)


@app.get("/api/health")
def health() -> dict:
    return {"ok": True, "has_key": bool(config.get_api_key())}


@app.post("/api/analyze", dependencies=[Depends(auth.require_user)])
def analyze(request: AnalyzeRequest, client=Depends(claude_service.create_client)) -> AnalyzeResponse:
    return claude_service.analyze(request, client)


# Last, so that it doesn't hide the addresses above.
site.serve(app)
