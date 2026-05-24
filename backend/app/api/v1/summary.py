from datetime import date, datetime, time, timedelta

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_user_id
from app.models.transaction import TransactionModel
from app.schemas.transaction import (
    CategorySummary,
    SummaryResponse,
    TimeseriesPoint,
    TimeseriesResponse,
)

router = APIRouter(prefix="/v1", tags=["summary"])


def _period_bounds(from_date: date, to_date: date) -> tuple[datetime, datetime]:
    return datetime.combine(from_date, time.min), datetime.combine(to_date, time.max)


def _sum_expenses(
    db: Session, user_id: str, start: datetime, end: datetime, is_expense: bool
) -> float:
    return float(
        db.query(func.coalesce(func.sum(TransactionModel.amount), 0.0))
        .filter(
            TransactionModel.user_id == user_id,
            TransactionModel.occurred_at >= start,
            TransactionModel.occurred_at <= end,
            TransactionModel.is_expense == is_expense,  # noqa: E712
        )
        .scalar()
        or 0.0
    )


@router.get("/summary", response_model=SummaryResponse)
def get_summary(
    from_date: date = Query(alias="from"),
    to_date: date = Query(alias="to"),
    db: Session = Depends(get_db),
    user_id: str = Depends(get_user_id),
) -> SummaryResponse:
    start, end = _period_bounds(from_date, to_date)
    period_days = (to_date - from_date).days + 1
    prev_to = from_date - timedelta(days=1)
    prev_from = prev_to - timedelta(days=period_days - 1)
    prev_start, prev_end = _period_bounds(prev_from, prev_to)

    total_expenses = _sum_expenses(db, user_id, start, end, True)
    total_income = _sum_expenses(db, user_id, start, end, False)
    prev_expenses = _sum_expenses(db, user_id, prev_start, prev_end, True)

    expense_change_pct = None
    if prev_expenses > 0:
        expense_change_pct = ((total_expenses - prev_expenses) / prev_expenses) * 100

    transaction_count = (
        db.query(TransactionModel)
        .filter(
            TransactionModel.user_id == user_id,
            TransactionModel.occurred_at >= start,
            TransactionModel.occurred_at <= end,
            TransactionModel.is_expense == True,  # noqa: E712
        )
        .count()
    )

    rows = (
        db.query(
            TransactionModel.category,
            func.sum(TransactionModel.amount).label("total"),
            func.count(TransactionModel.id).label("count"),
        )
        .filter(
            TransactionModel.user_id == user_id,
            TransactionModel.occurred_at >= start,
            TransactionModel.occurred_at <= end,
            TransactionModel.is_expense == True,  # noqa: E712
        )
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
            for r in rows
        ],
        key=lambda c: c.total,
        reverse=True,
    )

    return SummaryResponse(
        from_date=from_date,
        to_date=to_date,
        total_expenses=total_expenses,
        total_income=total_income,
        net_balance=total_income - total_expenses,
        expense_change_pct=expense_change_pct,
        transaction_count=transaction_count,
        by_category=by_category,
    )


@router.get("/summary/timeseries", response_model=TimeseriesResponse)
def get_timeseries(
    from_date: date = Query(alias="from"),
    to_date: date = Query(alias="to"),
    granularity: str = Query(default="day", pattern="^(day|week)$"),
    db: Session = Depends(get_db),
    user_id: str = Depends(get_user_id),
) -> TimeseriesResponse:
    start, end = _period_bounds(from_date, to_date)

    if granularity == "week":
        period_expr = func.strftime("%Y-W%W", TransactionModel.occurred_at)
    else:
        period_expr = func.date(TransactionModel.occurred_at)

    rows = (
        db.query(
            period_expr.label("period"),
            func.sum(TransactionModel.amount).label("total"),
            func.count(TransactionModel.id).label("count"),
        )
        .filter(
            TransactionModel.user_id == user_id,
            TransactionModel.occurred_at >= start,
            TransactionModel.occurred_at <= end,
            TransactionModel.is_expense == True,  # noqa: E712
        )
        .group_by("period")
        .order_by("period")
        .all()
    )

    points = [
        TimeseriesPoint(
            period=str(r.period),
            total=float(r.total or 0),
            count=int(r.count or 0),
        )
        for r in rows
    ]

    return TimeseriesResponse(
        from_date=from_date,
        to_date=to_date,
        granularity=granularity,
        points=points,
    )
