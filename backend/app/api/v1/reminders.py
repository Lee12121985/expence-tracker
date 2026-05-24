from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_user_id
from app.models.reminder import ReminderModel
from app.schemas.transaction import Reminder, ReminderCreate, ReminderListResponse

router = APIRouter(prefix="/v1/reminders", tags=["reminders"])


@router.get("", response_model=ReminderListResponse)
def list_reminders(
    db: Session = Depends(get_db),
    user_id: str = Depends(get_user_id),
) -> ReminderListResponse:
    rows = (
        db.query(ReminderModel)
        .filter(ReminderModel.user_id == user_id)
        .order_by(ReminderModel.due_at)
        .all()
    )
    return ReminderListResponse(items=[Reminder.model_validate(r) for r in rows])


@router.post("", response_model=Reminder, status_code=status.HTTP_201_CREATED)
def create_reminder(
    payload: ReminderCreate,
    db: Session = Depends(get_db),
    user_id: str = Depends(get_user_id),
) -> Reminder:
    row = ReminderModel(
        user_id=user_id,
        title=payload.title,
        amount=payload.amount,
        due_at=payload.due_at,
        recurrence=payload.recurrence,
        category=payload.category,
        enabled=payload.enabled,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return Reminder.model_validate(row)


@router.delete("/{reminder_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_reminder(
    reminder_id: UUID,
    db: Session = Depends(get_db),
    user_id: str = Depends(get_user_id),
) -> Response:
    row = (
        db.query(ReminderModel)
        .filter(
            ReminderModel.user_id == user_id,
            ReminderModel.id == str(reminder_id),
        )
        .first()
    )
    if not row:
        raise HTTPException(status_code=404, detail="Reminder not found")
    db.delete(row)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
