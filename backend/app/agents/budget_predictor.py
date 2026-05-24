from calendar import monthrange
from datetime import date, datetime, time, timedelta

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.transaction import TransactionModel


def run(db: Session, user_id: str, payload: dict) -> dict:
    today = date.today()
    months_back = int(payload.get("months", 3))
    totals: list[float] = []

    for i in range(months_back):
        d = today.replace(day=1) - timedelta(days=i * 28)
        year, month = d.year, d.month
        start = date(year, month, 1)
        end = date(year, month, monthrange(year, month)[1])
        total = (
            db.query(func.coalesce(func.sum(TransactionModel.amount), 0.0))
            .filter(
                TransactionModel.user_id == user_id,
                TransactionModel.occurred_at >= datetime.combine(start, time.min),
                TransactionModel.occurred_at <= datetime.combine(end, time.max),
                TransactionModel.is_expense == True,  # noqa: E712
            )
            .scalar()
        ) or 0.0
        totals.append(float(total))

    avg = sum(totals) / len(totals) if totals else 0.0
    projected = avg * 1.05
    current_month_start = today.replace(day=1)
    spent_mtd = (
        db.query(func.coalesce(func.sum(TransactionModel.amount), 0.0))
        .filter(
            TransactionModel.user_id == user_id,
            TransactionModel.occurred_at >= datetime.combine(current_month_start, time.min),
            TransactionModel.is_expense == True,  # noqa: E712
        )
        .scalar()
    ) or 0.0

    days_in_month = monthrange(today.year, today.month)[1]
    days_elapsed = max(today.day, 1)
    pace = (spent_mtd / days_elapsed) * days_in_month
    overspend_risk = pace > projected * 1.1

    return {
        "average_monthly_expense": round(avg, 2),
        "projected_month_end": round(projected, 2),
        "spent_month_to_date": round(float(spent_mtd), 2),
        "pace_projection": round(pace, 2),
        "overspend_risk": overspend_risk,
        "message": (
            "You may overspend this month at current pace"
            if overspend_risk
            else "Spending is on track for this month"
        ),
    }
