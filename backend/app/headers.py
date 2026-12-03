"""Tells the browser to be strict with this site."""

from fastapi import Request

from . import config

# Only this site's own files, plus the Google Fonts the screen loads.
CONTENT_POLICY = "; ".join(
    (
        "default-src 'self'",
        "style-src 'self' https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com",
        "img-src 'self' data:",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "frame-ancestors 'none'",
    )
)
# The API's own help pages (on your computer only) load files from elsewhere.
HELP_PAGES = ("/docs", "/redoc")


async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "same-origin"
    if request.url.path not in HELP_PAGES:
        response.headers["Content-Security-Policy"] = CONTENT_POLICY
    if config.ONLINE_HOST:
        response.headers["Strict-Transport-Security"] = "max-age=31536000"
    return response
