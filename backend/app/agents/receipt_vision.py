from sqlalchemy.orm import Session


def run(db: Session, user_id: str, payload: dict) -> dict:
    """Stub OCR agent — wire to vision API later."""
    return {
        "status": "stub",
        "message": "ReceiptVision OCR not configured. Set VISION_PROVIDER in a future release.",
        "extracted": {
            "shop_name": payload.get("shop_name"),
            "amount": payload.get("amount"),
            "gst": None,
            "date": payload.get("date"),
        },
    }
