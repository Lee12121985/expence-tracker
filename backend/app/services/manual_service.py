import hashlib
from datetime import datetime

from sqlalchemy.orm import Session

from app.models.transaction import TransactionModel
from app.schemas.transaction import ManualTransactionRequest, Transaction
from app.services.categorize_service import categorize_transactions


def create_manual_transaction(
    db: Session, user_id: str, payload: ManualTransactionRequest
) -> Transaction:
    occurred = payload.occurred_at or datetime.utcnow()
    classification = payload.classification.value if payload.classification else None
    is_income = classification in ("salary", "refund")
    txn_type = "credit" if is_income else "debit"

    external_id = hashlib.sha256(
        f"manual:{user_id}:{payload.title}:{payload.amount}:{occurred.isoformat()}".encode()
    ).hexdigest()[:32]

    existing = (
        db.query(TransactionModel)
        .filter(
            TransactionModel.user_id == user_id,
            TransactionModel.external_id == external_id,
        )
        .first()
    )
    if existing:
        return Transaction.model_validate(existing)

    note = payload.note or ""
    sms_excerpt = f"{payload.title}. {note}".strip()[:500]

    row = TransactionModel(
        user_id=user_id,
        external_id=external_id,
        amount=payload.amount,
        currency=payload.currency,
        transaction_type=txn_type,
        merchant_hint=payload.title,
        sms_excerpt=sms_excerpt or None,
        occurred_at=occurred,
        parse_status="manual",
        category=payload.category,
        classification=classification,
        is_expense=not is_income,
    )
    db.add(row)
    db.commit()
    db.refresh(row)

    if not payload.category:
        categorize_transactions(db, user_id, [row])
        db.refresh(row)

    return Transaction.model_validate(row)
