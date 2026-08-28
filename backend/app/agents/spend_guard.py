from datetime import datetime, timedelta

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.transaction import TransactionModel


def run(db: Session, user_id: str, payload: dict) -> dict:
    transaction_id = payload.get("transaction_id")
    if transaction_id:
        return _check_single(db, user_id, str(transaction_id))

    anomalies: list[dict] = []
    since = datetime.utcnow() - timedelta(days=30)
    rows = (
        db.query(TransactionModel)
        .filter(
            TransactionModel.user_id == user_id,
            TransactionModel.occurred_at >= since,
            TransactionModel.is_expense == True,  # noqa: E712
        )
        .order_by(TransactionModel.occurred_at.desc())
        .limit(200)
        .all()
    )
    for row in rows:
        result = _check_row(db, user_id, row)
        if result.get("is_anomaly"):
            anomalies.append(
                {
                    "transaction_id": row.id,
                    "merchant": row.normalized_merchant or row.merchant_hint,
                    "amount": row.amount,
                    "reason": result.get("reason"),
                }
            )
    return {"anomalies": anomalies[:20], "count": len(anomalies)}


def _check_single(db: Session, user_id: str, transaction_id: str) -> dict:
    row = (
        db.query(TransactionModel)
        .filter(
            TransactionModel.user_id == user_id,
            TransactionModel.id == transaction_id,
        )
        .first()
    )
    if not row:
        return {"error": "transaction not found"}
    return _check_row(db, user_id, row)


def _check_row(db: Session, user_id: str, row: TransactionModel) -> dict:
    merchant = row.normalized_merchant or row.merchant_hint
    if not merchant:
        return {"is_anomaly": False}

    since = datetime.utcnow() - timedelta(days=30)
    stats = (
        db.query(
            func.avg(TransactionModel.amount).label("avg"),
            func.max(TransactionModel.amount).label("max_amt"),
            func.count(TransactionModel.id).label("cnt"),
        )
        .filter(
            TransactionModel.user_id == user_id,
            TransactionModel.normalized_merchant == row.normalized_merchant,
            TransactionModel.occurred_at >= since,
            TransactionModel.id != row.id,
        )
        .first()
    )
    avg = float(stats.avg or 0) if stats else 0.0
    cnt = int(stats.cnt or 0) if stats else 0
    if cnt < 2 or avg <= 0:
        return {"is_anomaly": False}

    threshold = max(avg * 2.5, avg + 5000)
    if row.amount > threshold:
        return {
            "is_anomaly": True,
            "reason": (
                f"Amount {row.amount:.0f} {row.currency} is unusually high "
                f"vs avg {avg:.0f} {row.currency} for {merchant}"
            ),
            "transaction_id": row.id,
        }
    return {"is_anomaly": False}
