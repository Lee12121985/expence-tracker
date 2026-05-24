from fastapi.testclient import TestClient

from app.database import init_db
from app.main import app

client = TestClient(app)
USER = "test-user-001"


def setup_module():
    init_db()


def test_health():
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_sync_and_list():
    payload = {
        "transactions": [
            {
                "external_id": "test-txn-amzn-499",
                "amount": 499.0,
                "currency": "INR",
                "transaction_type": "debit",
                "merchant_hint": "AMZN",
                "sms_excerpt": "Rs 499 debited at AMZN",
                "sender": "HDFCBK",
                "occurred_at": "2025-05-01T10:00:00",
                "parse_status": "success",
            }
        ]
    }
    r = client.post(
        "/v1/transactions/sync",
        json=payload,
        headers={"X-User-Id": USER},
    )
    assert r.status_code == 200
    data = r.json()
    assert data["created"] >= 1 or data["updated"] >= 1

    r2 = client.get(
        "/v1/transactions",
        params={"from": "2025-05-01", "to": "2025-05-31"},
        headers={"X-User-Id": USER},
    )
    assert r2.status_code == 200
    items = r2.json()["items"]
    assert len(items) >= 1
    assert items[0].get("normalized_merchant") or items[0].get("category")
