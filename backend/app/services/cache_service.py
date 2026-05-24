from sqlalchemy.orm import Session

from app.ai.base import CategorizeResult
from app.config import settings
from app.models.categorization_cache import CategorizationCacheModel
from app.services.merchant_service import merchant_cache_key


def get_cached_categorization(
    db: Session, canonical_merchant: str
) -> CategorizeResult | None:
    key = merchant_cache_key(canonical_merchant)
    row = (
        db.query(CategorizationCacheModel)
        .filter(CategorizationCacheModel.merchant_key == key)
        .first()
    )
    if not row:
        return None
    return CategorizeResult(
        category=row.category,
        subcategory=row.subcategory,
        normalized_merchant=row.canonical_merchant,
        classification=row.classification,
        is_expense=row.is_expense,
        confidence=row.confidence,
    )


def set_cached_categorization(
    db: Session,
    canonical_merchant: str,
    result: CategorizeResult,
    provider: str,
) -> None:
    key = merchant_cache_key(canonical_merchant)
    row = (
        db.query(CategorizationCacheModel)
        .filter(CategorizationCacheModel.merchant_key == key)
        .first()
    )
    if row:
        row.category = result.category
        row.subcategory = result.subcategory
        row.classification = result.classification
        row.is_expense = result.is_expense
        row.confidence = result.confidence
        row.canonical_merchant = result.normalized_merchant or canonical_merchant
        row.provider = provider
    else:
        db.add(
            CategorizationCacheModel(
                merchant_key=key,
                canonical_merchant=result.normalized_merchant or canonical_merchant,
                category=result.category,
                subcategory=result.subcategory,
                classification=result.classification,
                is_expense=result.is_expense,
                confidence=result.confidence,
                provider=provider,
            )
        )
    db.commit()
