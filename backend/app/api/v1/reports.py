from calendar import monthrange
from datetime import date, datetime, time

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_user_id
from app.models.transaction import TransactionModel
from app.schemas.transaction import (
    CategorySummary,
    MerchantSummary,
    MonthlyReportResponse,
)

router = APIRouter(prefix="/v1/reports", tags=["reports"])


@router.get("/monthly", response_model=MonthlyReportResponse)
def get_monthly_report(
    year: int = Query(..., ge=2000),
    month: int = Query(..., ge=1, le=12),
    db: Session = Depends(get_db),
    user_id: str = Depends(get_user_id),
) -> MonthlyReportResponse:
    start = date(year, month, 1)
    end = date(year, month, monthrange(year, month)[1])
    start_dt = datetime.combine(start, time.min)
    end_dt = datetime.combine(end, time.max)

    expense_filter = [
        TransactionModel.user_id == user_id,
        TransactionModel.occurred_at >= start_dt,
        TransactionModel.occurred_at <= end_dt,
        TransactionModel.is_expense == True,  # noqa: E712
    ]
    income_filter = [
        TransactionModel.user_id == user_id,
        TransactionModel.occurred_at >= start_dt,
        TransactionModel.occurred_at <= end_dt,
        TransactionModel.is_expense == False,  # noqa: E712
    ]

    total_expenses = (
        db.query(func.coalesce(func.sum(TransactionModel.amount), 0.0))
        .filter(*expense_filter)
        .scalar()
    ) or 0.0
    total_income = (
        db.query(func.coalesce(func.sum(TransactionModel.amount), 0.0))
        .filter(*income_filter)
        .scalar()
    ) or 0.0

    cat_rows = (
        db.query(
            TransactionModel.category,
            func.sum(TransactionModel.amount).label("total"),
            func.count(TransactionModel.id).label("count"),
        )
        .filter(*expense_filter)
        .group_by(TransactionModel.category)
        .all()
    )
    by_category = sorted(
        [
            CategorySummary(
                category=r.category or "Other",
                total=float(r.total or 0),
                count=int(r.count or 0),
            )
            for r in cat_rows
        ],
        key=lambda c: c.total,
        reverse=True,
    )

    merchant_rows = (
        db.query(
            TransactionModel.normalized_merchant,
            TransactionModel.merchant_hint,
            func.sum(TransactionModel.amount).label("total"),
            func.count(TransactionModel.id).label("count"),
        )
        .filter(*expense_filter)
        .group_by(TransactionModel.normalized_merchant, TransactionModel.merchant_hint)
        .order_by(func.sum(TransactionModel.amount).desc())
        .limit(10)
        .all()
    )
    top_merchants = [
        MerchantSummary(
            merchant=r.normalized_merchant or r.merchant_hint or "Unknown",
            total=float(r.total or 0),
            count=int(r.count or 0),
        )
        for r in merchant_rows
    ]

    return MonthlyReportResponse(
        year=year,
        month=month,
        total_expenses=float(total_expenses),
        total_income=float(total_income),
        net_balance=float(total_income) - float(total_expenses),
        by_category=by_category,
        top_merchants=top_merchants,
    )
