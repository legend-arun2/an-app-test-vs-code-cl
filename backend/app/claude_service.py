"""Asks Claude to analyze a decision and turns problems into readable messages."""

import json
import logging

import anthropic
from pydantic import ValidationError

from . import config
from .prompt import SYSTEM_PROMPT
from .schemas import Analysis, AnalyzeRequest, AnalyzeResponse


class AnalysisError(Exception):
    """A problem that can be shown to the user as it is."""

    def __init__(self, message: str, status_code: int = 502):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


def key_location() -> str:
    return "the hosting service's settings" if config.ONLINE_HOST else "backend/.env"


def create_client() -> anthropic.Anthropic:
    api_key = config.get_api_key()
    if not api_key:
        raise AnalysisError(f"No API key yet. Add ANTHROPIC_API_KEY to {key_location()}.", 503)
    return anthropic.Anthropic(api_key=api_key)


def analyze(request: AnalyzeRequest, client: anthropic.Anthropic) -> AnalyzeResponse:
    try:
        response = client.messages.create(
            model=config.MODEL,
            max_tokens=config.MAX_TOKENS,
            system=SYSTEM_PROMPT,
            output_config={
                "effort": config.EFFORT,
                "format": {"type": "json_schema", "schema": anthropic.transform_schema(Analysis)},
            },
            messages=[{"role": "user", "content": json.dumps(request.model_dump())}],
        )
    except anthropic.AuthenticationError as error:
        # Not 401: that would look as if the person's sign-in had run out.
        raise AnalysisError(f"The API key was rejected. Check it in {key_location()}.", 503) from error
    except anthropic.RateLimitError as error:
        raise AnalysisError("Rate limited. Wait a moment and try again.", 429) from error
    except anthropic.APIStatusError as error:
        # The details go to the server log, not to the person using the app.
        logging.getLogger("uvicorn.error").error("Claude API error %s: %s", error.status_code, error.message)
        raise AnalysisError("Claude couldn't do this right now. Try again in a moment.") from error
    except anthropic.APITimeoutError as error:
        raise AnalysisError("Claude took too long to answer. Try again.", 504) from error
    except anthropic.APIConnectionError as error:
        raise AnalysisError("Couldn't reach Anthropic. Try again in a moment.") from error

    if response.stop_reason == "refusal":
        raise AnalysisError("Claude declined to analyze this one. Try rephrasing the decision.", 422)
    if response.stop_reason == "max_tokens":
        raise AnalysisError("The answer was cut off. Try fewer options.")

    text = "".join(block.text for block in response.content if block.type == "text")
    try:
        analysis = Analysis.model_validate_json(text)
    except ValidationError as error:
        raise AnalysisError("The AI reply couldn't be read. Try again.") from error

    return AnalyzeResponse(**check(analysis, request).model_dump(), source=config.MODEL_LABEL)


def check(analysis: Analysis, request: AnalyzeRequest) -> Analysis:
    """Reject answers the screen can't show, and keep scores between 1 and 10."""
    if not analysis.criteria or len(analysis.options) < 2:
        raise AnalysisError("The AI returned an incomplete comparison. Try again.")

    if request.options:
        if len(analysis.options) != len(request.options):
            raise AnalysisError("The AI didn't analyze the options you listed. Try again.")
        for option, name in zip(analysis.options, request.options):
            option.name = name

    if len({option.name.strip().casefold() for option in analysis.options}) != len(analysis.options):
        raise AnalysisError("The AI returned two options with the same name. Try again.")

    for option in analysis.options:
        if len(option.scores) != len(analysis.criteria):
            raise AnalysisError("The AI returned scores that don't match the criteria. Try again.")
        option.scores = [min(10, max(1, score)) for score in option.scores]

    return analysis
