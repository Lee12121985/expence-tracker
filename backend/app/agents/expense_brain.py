from sqlalchemy.orm import Session

from app.ai.base import CategorizeInput
from app.ai.factory import get_ai_provider
from app.config import settings
from app.services.cache_service import get_cached_categorization, set_cached_categorization
from app.services.merchant_service import resolve_merchant
from app.utils.masking import mask_sensitive_text


def run(db: Session, user_id: str, payload: dict) -> dict:
    """Categorize merchant/text without persisting a transaction."""
    merchant_hint = payload.get("merchant_hint") or payload.get("title") or ""
    sms_excerpt = payload.get("sms_excerpt") or payload.get("note") or ""
    amount = float(payload.get("amount", 0))
    transaction_type = payload.get("transaction_type", "debit")
    occurred_at = payload.get("occurred_at", "2025-01-01T00:00:00")

    canonical, default_cat, default_cls = resolve_merchant(db, merchant_hint, sms_excerpt)
    lookup_name = canonical or merchant_hint or "unknown"

    cached = get_cached_categorization(db, lookup_name)
    if cached:
        return {
            "category": cached.category,
            "subcategory": cached.subcategory,
            "normalized_merchant": cached.normalized_merchant,
            "classification": cached.classification,
            "is_expense": cached.is_expense,
            "confidence": cached.confidence,
            "source": "cache",
        }

    provider = get_ai_provider()
    inp = CategorizeInput(
        amount=amount,
        merchant_hint=mask_sensitive_text(merchant_hint) or canonical,
        sms_excerpt=mask_sensitive_text(sms_excerpt),
        transaction_type=transaction_type,
        occurred_at=occurred_at,
        default_category=default_cat,
        default_classification=default_cls,
    )
    results = provider.categorize_batch([inp], None)
    result = results[0]
    if result.normalized_merchant or lookup_name:
        set_cached_categorization(
            db,
            result.normalized_merchant or lookup_name,
            result,
            settings.ai_provider,
        )
        db.commit()

    return {
        "category": result.category,
        "subcategory": result.subcategory,
        "normalized_merchant": result.normalized_merchant,
        "classification": result.classification,
        "is_expense": result.is_expense,
        "confidence": result.confidence,
        "source": settings.ai_provider,
    }
