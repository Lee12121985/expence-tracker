from app.ai.base import CategorizeResult
from app.database import SessionLocal, init_db
from app.services.cache_service import get_cached_categorization, set_cached_categorization


def test_cache_roundtrip():
    init_db()
    db = SessionLocal()
    try:
        result = CategorizeResult(
            category="Shopping",
            subcategory=None,
            normalized_merchant="Amazon",
            classification="expense",
            is_expense=True,
            confidence=0.9,
        )
        set_cached_categorization(db, "Amazon", result, "rules")
        cached = get_cached_categorization(db, "Amazon")
        assert cached is not None
        assert cached.category == "Shopping"
        assert cached.classification == "expense"
    finally:
        db.close()
