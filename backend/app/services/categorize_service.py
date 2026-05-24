from sqlalchemy.orm import Session

from app.ai.base import CategorizeInput, CategorizeResult
from app.ai.factory import get_ai_provider
from app.config import settings
from app.models.transaction import TransactionModel
from app.services.cache_service import get_cached_categorization, set_cached_categorization
from app.services.merchant_service import resolve_merchant
from app.utils.masking import mask_sensitive_text


def _few_shot_examples(db: Session, user_id: str) -> list[dict]:
    rows = (
        db.query(TransactionModel)
        .filter(
            TransactionModel.user_id == user_id,
            TransactionModel.user_category_override.isnot(None),
        )
        .order_by(TransactionModel.updated_at.desc())
        .limit(10)
        .all()
    )
    return [
        {
            "merchant_hint": r.merchant_hint or r.normalized_merchant,
            "category": r.user_category_override or r.category,
            "subcategory": r.subcategory,
            "classification": r.classification,
        }
        for r in rows
    ]


def _is_expense_for_classification(classification: str) -> bool:
    return classification in ("expense", "emi")


def categorize_transactions(
    db: Session, user_id: str, transactions: list[TransactionModel]
) -> int:
    if not transactions:
        return 0

    provider = get_ai_provider()
    provider_name = settings.ai_provider
    examples = _few_shot_examples(db, user_id)
    threshold = settings.confidence_review_threshold

    uncached: list[tuple[TransactionModel, CategorizeInput, str]] = []

    for txn in transactions:
        canonical, default_cat, default_cls = resolve_merchant(
            db, txn.merchant_hint, txn.sms_excerpt
        )
        if canonical:
            txn.normalized_merchant = canonical

        lookup_name = canonical or txn.merchant_hint or "unknown"
        cached = get_cached_categorization(db, lookup_name)
        if cached:
            _apply_result(txn, cached, threshold)
            continue

        masked_sms = mask_sensitive_text(txn.sms_excerpt)
        masked_hint = mask_sensitive_text(txn.merchant_hint)

        inp = CategorizeInput(
            amount=txn.amount,
            merchant_hint=masked_hint or canonical,
            sms_excerpt=masked_sms,
            transaction_type=txn.transaction_type,
            occurred_at=txn.occurred_at.isoformat(),
            default_category=default_cat,
            default_classification=default_cls,
        )
        uncached.append((txn, inp, lookup_name))

    if uncached:
        inputs = [item[1] for item in uncached]
        results = provider.categorize_batch(inputs, examples)
        for (txn, _inp, lookup_name), result in zip(uncached, results, strict=True):
            _apply_result(txn, result, threshold)
            if result.normalized_merchant or lookup_name:
                set_cached_categorization(
                    db,
                    result.normalized_merchant or lookup_name,
                    result,
                    provider_name,
                )

    db.commit()
    return len(transactions)


def _apply_result(
    txn: TransactionModel, result: CategorizeResult, threshold: float
) -> None:
    txn.category = result.category
    txn.subcategory = result.subcategory
    txn.normalized_merchant = result.normalized_merchant or txn.normalized_merchant
    txn.classification = result.classification
    txn.is_expense = result.is_expense
    txn.confidence = result.confidence
    txn.needs_review = result.confidence < threshold
