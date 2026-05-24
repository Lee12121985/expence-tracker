from datetime import datetime, timedelta

from sqlalchemy.orm import Session

from app.models.reminder import ReminderModel


def run(db: Session, user_id: str, payload: dict) -> dict:
    action = payload.get("action", "upcoming")
    if action == "upcoming":
        horizon = datetime.utcnow() + timedelta(days=int(payload.get("days", 7)))
        rows = (
            db.query(ReminderModel)
            .filter(
                ReminderModel.user_id == user_id,
                ReminderModel.enabled == True,  # noqa: E712
                ReminderModel.due_at <= horizon,
                ReminderModel.due_at >= datetime.utcnow() - timedelta(days=1),
            )
            .order_by(ReminderModel.due_at)
            .all()
        )
        return {
            "upcoming": [
                {
                    "id": r.id,
                    "title": r.title,
                    "amount": r.amount,
                    "due_at": r.due_at.isoformat(),
                    "category": r.category,
                }
                for r in rows
            ]
        }
    return {"error": f"unknown action: {action}"}
