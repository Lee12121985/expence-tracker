from fastapi.testclient import TestClient

from app.database import init_db
from app.main import app

client = TestClient(app)
USER = "test-extended-001"


def setup_module():
    init_db()


def test_manual_create_and_delete():
    r = client.post(
        "/v1/transactions/manual",
        json={
            "title": "Coffee shop",
            "amount": 120.0,
            "category": "Food",
            "classification": "expense",
        },
        headers={"X-User-Id": USER},
    )
    assert r.status_code == 201
    txn_id = r.json()["id"]

    r2 = client.get(
        "/v1/summary",
        params={"from": "2020-01-01", "to": "2030-12-31"},
        headers={"X-User-Id": USER},
    )
    assert r2.status_code == 200
    body = r2.json()
    assert "total_income" in body
    assert "net_balance" in body

    r3 = client.delete(
        f"/v1/transactions/{txn_id}",
        headers={"X-User-Id": USER},
    )
    assert r3.status_code == 204


def test_timeseries_and_monthly_report():
    client.post(
        "/v1/transactions/manual",
        json={"title": "Test fuel", "amount": 500, "category": "Fuel"},
        headers={"X-User-Id": USER},
    )
    r = client.get(
        "/v1/summary/timeseries",
        params={"from": "2020-01-01", "to": "2030-12-31", "granularity": "day"},
        headers={"X-User-Id": USER},
    )
    assert r.status_code == 200
    assert "points" in r.json()

    r2 = client.get(
        "/v1/reports/monthly",
        params={"year": 2025, "month": 5},
        headers={"X-User-Id": USER},
    )
    assert r2.status_code == 200
    assert "top_merchants" in r2.json()


def test_reminders_crud():
    r = client.post(
        "/v1/reminders",
        json={
            "title": "Electricity bill",
            "amount": 1500,
            "due_at": "2025-06-01T00:00:00",
        },
        headers={"X-User-Id": USER},
    )
    assert r.status_code == 201
    rid = r.json()["id"]

    r2 = client.get("/v1/reminders", headers={"X-User-Id": USER})
    assert r2.status_code == 200
    assert any(item["id"] == rid for item in r2.json()["items"])

    r3 = client.delete(f"/v1/reminders/{rid}", headers={"X-User-Id": USER})
    assert r3.status_code == 204
