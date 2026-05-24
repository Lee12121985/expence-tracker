import json
from calendar import monthrange
from datetime import date, datetime, time, timedelta

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.insight_cache import InsightCacheModel
from app.models.transaction import TransactionModel


def run(db: Session, user_id: str, payload: dict) -> dict:
    today = date.today()
    year = int(payload.get("year", today.year))
    month = int(payload.get("month", today.month))
    period_key = f"{year}-{month:02d}"

    cached = (
        db.query(InsightCacheModel)
        .filter(
            InsightCacheModel.user_id == user_id,
            InsightCacheModel.period == period_key,
        )
        .first()
    )
    if cached and not payload.get("refresh"):
        return json.loads(cached.payload)

    start = date(year, month, 1)
    last_day = monthrange(year, month)[1]
    end = date(year, month, last_day)
    prev_end = start - timedelta(days=1)
    prev_start = date(prev_end.year, prev_end.month, 1)

    current = _category_totals(db, user_id, start, end)
    previous = _category_totals(db, user_id, prev_start, prev_end)

    insights: list[dict] = []
    for cat, total in current.items():
        prev = previous.get(cat, 0.0)
        if prev > 0:
            change = ((total - prev) / prev) * 100
            if abs(change) >= 10:
                direction = "increased" if change > 0 else "decreased"
                insights.append(
                    {
                        "type": "category_change",
                        "category": cat,
                        "message": f"{cat} spending {direction} {abs(change):.0f}% vs last month",
                        "change_pct": round(change, 1),
                        "current_total": round(total, 2),
                        "previous_total": round(prev, 2),
                    }
                )

    top = (
        db.query(
            TransactionModel.normalized_merchant,
            func.sum(TransactionModel.amount).label("total"),
        )
        .filter(
            TransactionModel.user_id == user_id,
            TransactionModel.occurred_at >= datetime.combine(start, time.min),
            TransactionModel.occurred_at <= datetime.combine(end, time.max),
            TransactionModel.is_expense == True,  # noqa: E712
        )
        .group_by(TransactionModel.normalized_merchant)
        .order_by(func.sum(TransactionModel.amount).desc())
        .limit(3)
        .all()
    )

    result = {
        "period": period_key,
        "insights": insights[:5],
        "top_merchants": [
            {"merchant": r.normalized_merchant or "Unknown", "total": float(r.total or 0)}
            for r in top
        ],
        "summary_text": insights[0]["message"] if insights else "Spending is stable this month",
    }

    if cached:
        cached.payload = json.dumps(result)
    else:
        db.add(
            InsightCacheModel(
                user_id=user_id,
                period=period_key,
                payload=json.dumps(result),
            )
        )
    db.commit()
    return result


def _category_totals(
    db: Session, user_id: str, start: date, end: date
) -> dict[str, float]:
    rows = (
        db.query(
            TransactionModel.category,
            func.sum(TransactionModel.amount).label("total"),
        )
        .filter(
            TransactionModel.user_id == user_id,
            TransactionModel.occurred_at >= datetime.combine(start, time.min),
            TransactionModel.occurred_at <= datetime.combine(end, time.max),
            TransactionModel.is_expense == True,  # noqa: E712
        )
        .group_by(TransactionModel.category)
        .all()
    )
    return {r.category or "Other": float(r.total or 0) for r in rows}
