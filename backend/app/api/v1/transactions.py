from datetime import date, datetime, time
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_user_id
from app.models.transaction import TransactionModel
from app.schemas.transaction import (
    ManualTransactionRequest,
    RecategorizeRequest,
    RecategorizeResponse,
    SyncRequest,
    SyncResponse,
    Transaction,
    TransactionListResponse,
    TransactionPatch,
)
from app.services.categorize_service import categorize_transactions
from app.services.manual_service import create_manual_transaction
from app.services.sync_service import sync_transactions

router = APIRouter(prefix="/v1/transactions", tags=["transactions"])


@router.post("/manual", response_model=Transaction, status_code=status.HTTP_201_CREATED)
def post_manual(
    payload: ManualTransactionRequest,
    db: Session = Depends(get_db),
    user_id: str = Depends(get_user_id),
) -> Transaction:
    return create_manual_transaction(db, user_id, payload)


@router.post("/sync", response_model=SyncResponse)
def post_sync(
    payload: SyncRequest,
    db: Session = Depends(get_db),
    user_id: str = Depends(get_user_id),
) -> SyncResponse:
    return sync_transactions(db, user_id, payload)


@router.get("", response_model=TransactionListResponse)
def list_transactions(
    from_date: date = Query(alias="from"),
    to_date: date = Query(alias="to"),
    category: str | None = None,
    needs_review: bool | None = None,
    classification: str | None = None,
    limit: int = Query(default=100, le=500),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
    user_id: str = Depends(get_user_id),
) -> TransactionListResponse:
    start = datetime.combine(from_date, time.min)
    end = datetime.combine(to_date, time.max)
    query = db.query(TransactionModel).filter(
        TransactionModel.user_id == user_id,
        TransactionModel.occurred_at >= start,
        TransactionModel.occurred_at <= end,
    )
    if category:
        query = query.filter(TransactionModel.category == category)
    if needs_review is not None:
        query = query.filter(TransactionModel.needs_review == needs_review)
    if classification:
        query = query.filter(TransactionModel.classification == classification)

    total = query.count()
    rows = (
        query.order_by(TransactionModel.occurred_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )
    return TransactionListResponse(
        items=[Transaction.model_validate(r) for r in rows],
        total=total,
    )


@router.post("/recategorize", response_model=RecategorizeResponse)
def recategorize(
    payload: RecategorizeRequest,
    db: Session = Depends(get_db),
    user_id: str = Depends(get_user_id),
) -> RecategorizeResponse:
    rows = (
        db.query(TransactionModel)
        .filter(
            TransactionModel.user_id == user_id,
            TransactionModel.id.in_([str(tid) for tid in payload.transaction_ids]),
        )
        .all()
    )
    if not rows:
        return RecategorizeResponse(updated=0, items=[])
    count = categorize_transactions(db, user_id, rows)
    for row in rows:
        db.refresh(row)
    return RecategorizeResponse(
        updated=count,
        items=[Transaction.model_validate(r) for r in rows],
    )


@router.get("/{transaction_id}", response_model=Transaction)
def get_transaction(
    transaction_id: UUID,
    db: Session = Depends(get_db),
    user_id: str = Depends(get_user_id),
) -> Transaction:
    row = _get_or_404(db, user_id, transaction_id)
    return Transaction.model_validate(row)


@router.delete("/{transaction_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_transaction(
    transaction_id: UUID,
    db: Session = Depends(get_db),
    user_id: str = Depends(get_user_id),
) -> Response:
    row = _get_or_404(db, user_id, transaction_id)
    db.delete(row)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.patch("/{transaction_id}", response_model=Transaction)
def patch_transaction(
    transaction_id: UUID,
    payload: TransactionPatch,
    db: Session = Depends(get_db),
    user_id: str = Depends(get_user_id),
) -> Transaction:
    row = _get_or_404(db, user_id, transaction_id)
    if payload.category is not None:
        row.category = payload.category
    if payload.subcategory is not None:
        row.subcategory = payload.subcategory
    if payload.classification is not None:
        row.classification = payload.classification.value
        row.is_expense = payload.classification.value in ("expense", "emi")
    if payload.is_expense is not None:
        row.is_expense = payload.is_expense
    if payload.user_category_override is not None:
        row.user_category_override = payload.user_category_override
        row.category = payload.user_category_override
        row.needs_review = False
    db.commit()
    db.refresh(row)
    return Transaction.model_validate(row)


def _get_or_404(
    db: Session, user_id: str, transaction_id: UUID
) -> TransactionModel:
    row = (
        db.query(TransactionModel)
        .filter(
            TransactionModel.user_id == user_id,
            TransactionModel.id == str(transaction_id),
        )
        .first()
    )
    if not row:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return row
