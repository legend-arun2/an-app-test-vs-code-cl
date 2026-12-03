"""Refuses requests that are far bigger than anything the screen sends."""

from fastapi.responses import JSONResponse

MAX_BODY_BYTES = 64 * 1024


class LimitBody:
    """Reads the request a piece at a time and stops once it is too big."""

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            return await self.app(scope, receive, send)

        body = bytearray()
        more = True
        while more:
            message = await receive()
            if message["type"] == "http.disconnect":
                return
            body += message.get("body", b"")
            more = message.get("more_body", False)
            if len(body) > MAX_BODY_BYTES:
                refusal = JSONResponse({"detail": "That is too much text. Shorten it and try again."}, status_code=413)
                return await refusal(scope, receive, send)

        passed_on = False

        async def replay():
            nonlocal passed_on
            if passed_on:
                return await receive()
            passed_on = True
            return {"type": "http.request", "body": bytes(body), "more_body": False}

        await self.app(scope, replay, send)
