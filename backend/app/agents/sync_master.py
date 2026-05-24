from sqlalchemy.orm import Session

from app.schemas.transaction import SyncRequest
from app.services.sync_service import sync_transactions


def run(db: Session, user_id: str, payload: dict) -> dict:
    transactions = payload.get("transactions", [])
    if not transactions:
        return {"error": "transactions array required in payload"}
    req = SyncRequest.model_validate({"transactions": transactions})
    result = sync_transactions(db, user_id, req)
    return {
        "created": result.created,
        "updated": result.updated,
        "categorized": result.categorized,
    }
