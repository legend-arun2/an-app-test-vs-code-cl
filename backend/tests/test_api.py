"""Backend tests. Claude is simulated, so they need no key and cost nothing."""

import json
from types import SimpleNamespace

import anthropic
import httpx2
import pytest
from fastapi.testclient import TestClient

from app import auth, claude_service, config
from app.main import app

REQUEST = {"decision": "Rent or buy?", "options": ["Rent", "Buy"], "context": ""}


def option(name, scores):
    lists = ("pros", "cons", "strengths", "weaknesses", "opportunities", "threats")
    return {"name": name, "scores": scores, **{key: ["x"] for key in lists}}


def reply(**changes):
    data = {
        "summary": "s",
        "question": "q",
        "criteria": [{"name": "Cost", "weight": 3}],
        "options": [option("rent", [7]), option("buy", [99])],
    }
    return json.dumps({**data, **changes})


class FakeClient:
    def __init__(self, text="", stop_reason="end_turn", error=None):
        self.sent = None
        self.result = SimpleNamespace(
            stop_reason=stop_reason,
            content=[SimpleNamespace(type="thinking"), SimpleNamespace(type="text", text=text)],
        )
        self.error = error
        self.messages = self

    def create(self, **kwargs):
        self.sent = kwargs
        if self.error:
            raise self.error
        return self.result


@pytest.fixture
def web():
    # These tests are about analysis, so pretend someone is signed in. test_auth.py covers signing in.
    app.dependency_overrides[auth.require_user] = lambda: "tester@example.test"
    yield TestClient(app, base_url="http://localhost")
    app.dependency_overrides.clear()


def use(client):
    app.dependency_overrides[claude_service.create_client] = lambda: client
    return client


def test_good_answer_keeps_user_names_and_limits_scores(web):
    fake = use(FakeClient(reply()))
    body = web.post("/api/analyze", json=REQUEST).json()
    assert [o["name"] for o in body["options"]] == ["Rent", "Buy"]
    assert body["options"][1]["scores"] == [10]
    assert body["source"] == config.MODEL_LABEL
    assert fake.sent["model"] == "claude-haiku-5-5"
    assert fake.sent["output_config"]["format"]["schema"]["additionalProperties"] is False


@pytest.mark.parametrize(
    "changes, message",
    [
        ({"decision": "  "}, "Describe your decision"),
        ({"options": ["Rent"]}, "Add a second option"),
        ({"options": ["Rent", " rent "]}, "same name"),
    ],
)
def test_bad_input_is_explained(web, changes, message):
    use(FakeClient(reply()))
    response = web.post("/api/analyze", json={**REQUEST, **changes})
    assert response.status_code == 422
    assert message in response.json()["detail"]


@pytest.mark.parametrize(
    "fake, message",
    [
        (FakeClient(stop_reason="refusal"), "declined"),
        (FakeClient(stop_reason="max_tokens"), "cut off"),
        (FakeClient("not json"), "couldn't be read"),
        (FakeClient(reply(options=[option("a", [1])])), "incomplete"),
        (FakeClient(reply(options=[option("a", [1]), option("b", [1, 2])])), "don't match"),
    ],
)
def test_bad_answers_are_explained(web, fake, message):
    use(fake)
    response = web.post("/api/analyze", json=REQUEST)
    assert response.status_code >= 400
    assert message in response.json()["detail"]


def test_suggested_options_must_have_different_names(web):
    use(FakeClient(reply(options=[option("A", [1]), option("a", [2])])))
    response = web.post("/api/analyze", json={**REQUEST, "options": []})
    assert "same name" in response.json()["detail"]


def test_rejected_key(web):
    request = httpx2.Request("POST", "https://api.anthropic.com/v1/messages")
    error = anthropic.AuthenticationError("no", response=httpx2.Response(401, request=request), body=None)
    use(FakeClient(error=error))
    response = web.post("/api/analyze", json=REQUEST)
    assert response.status_code == 503
    assert "rejected" in response.json()["detail"]


def test_missing_key(web, monkeypatch):
    monkeypatch.setattr(config, "get_api_key", lambda: "")
    response = web.post("/api/analyze", json=REQUEST)
    assert response.status_code == 503
    assert "backend/.env" in response.json()["detail"]


def test_other_host_names_are_refused():
    assert TestClient(app, base_url="http://evil.example").get("/api/health").status_code == 400
