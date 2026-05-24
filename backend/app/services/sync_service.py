from sqlalchemy.orm import Session

from app.models.transaction import TransactionModel
from app.schemas.transaction import SyncRequest, SyncResponse, SyncTransactionItem
from app.services.categorize_service import categorize_transactions


def sync_transactions(
    db: Session, user_id: str, payload: SyncRequest
) -> SyncResponse:
    created = 0
    updated = 0
    to_categorize: list[TransactionModel] = []

    for item in payload.transactions:
        existing = (
            db.query(TransactionModel)
            .filter(
                TransactionModel.user_id == user_id,
                TransactionModel.external_id == item.external_id,
            )
            .first()
        )
        if existing:
            _apply_item(existing, item)
            updated += 1
            if not existing.category and not existing.user_category_override:
                to_categorize.append(existing)
        else:
            txn = TransactionModel(user_id=user_id, external_id=item.external_id)
            _apply_item(txn, item)
            db.add(txn)
            created += 1
            to_categorize.append(txn)

    db.commit()

    categorized = 0
    if to_categorize:
        for txn in to_categorize:
            db.refresh(txn)
        categorized = categorize_transactions(db, user_id, to_categorize)

    return SyncResponse(created=created, updated=updated, categorized=categorized)


def _apply_item(model: TransactionModel, item: SyncTransactionItem) -> None:
    model.amount = item.amount
    model.currency = item.currency
    model.transaction_type = item.transaction_type.value
    model.merchant_hint = item.merchant_hint
    model.sms_excerpt = item.sms_excerpt
    model.sender = item.sender
    model.occurred_at = item.occurred_at
    model.parse_status = item.parse_status.value
    model.balance = item.balance
