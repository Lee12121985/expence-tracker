from fastapi.testclient import TestClient

from app.database import init_db
from app.main import app

client = TestClient(app)
USER = "test-agents-001"


def setup_module():
    init_db()


def test_invoke_speak_track():
    r = client.post(
        "/v1/agents/invoke",
        json={"agent": "speak_track", "payload": {"text": "Spent 250 for petrol"}},
        headers={"X-User-Id": USER},
    )
    assert r.status_code == 200
    data = r.json()
    assert data["agent"] == "speak_track"
    assert data["result"]["amount"] == 250


def test_invoke_speak_track_usd():
    r = client.post(
        "/v1/agents/invoke",
        json={"agent": "speak_track", "payload": {"text": "Spent $25 on coffee"}},
        headers={"X-User-Id": USER},
    )
    assert r.status_code == 200
    assert r.json()["result"]["amount"] == 25


def test_invoke_money_mind():
    r = client.post(
        "/v1/agents/invoke",
        json={"agent": "money_mind", "payload": {"year": 2025, "month": 5}},
        headers={"X-User-Id": USER},
    )
    assert r.status_code == 200
    assert "summary_text" in r.json()["result"]


def test_invoke_receipt_vision_stub():
    r = client.post(
        "/v1/agents/invoke",
        json={"agent": "receipt_vision", "payload": {}},
        headers={"X-User-Id": USER},
    )
    assert r.status_code == 200
    assert r.json()["result"]["status"] == "stub"
