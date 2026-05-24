from app.database import SessionLocal, init_db
from app.services.merchant_service import resolve_merchant


def test_amazon_alias():
    init_db()
    db = SessionLocal()
    try:
        canonical, category, classification = resolve_merchant(db, "AMZN Pay")
        assert canonical == "Amazon"
        assert category == "Shopping"
        assert classification == "expense"
    finally:
        db.close()
