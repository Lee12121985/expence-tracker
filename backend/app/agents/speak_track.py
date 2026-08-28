import re
from datetime import date, datetime

from sqlalchemy.orm import Session

from app.agents import expense_brain


_AMOUNT_RE = re.compile(
    r"(?:rs\.?|inr|usd|eur|gbp|aed|sgd|\$|€|£|₹|¥)\s*([\d,]+(?:\.\d+)?)|"
    r"([\d,]+(?:\.\d+)?)\s*(?:rs|inr|usd|eur|gbp|dollars?|euros?|pounds?)?",
    re.I,
)
_INCOME_RE = re.compile(r"\b(salary|received|credited|income)\b", re.I)
_EXPENSE_RE = re.compile(r"\b(spent|paid|debited|purchase|bought)\b", re.I)


def run(db: Session, user_id: str, payload: dict) -> dict:
    text = (payload.get("text") or payload.get("transcript") or "").strip()
    if not text:
        return {"error": "text is required"}

    amount = 0.0
    for m in _AMOUNT_RE.finditer(text):
        raw = m.group(1) or m.group(2)
        if raw:
            amount = float(raw.replace(",", ""))
            break

    txn_type = "debit"
    classification = "expense"
    if _INCOME_RE.search(text):
        txn_type = "credit"
        classification = "salary"
    elif _EXPENSE_RE.search(text):
        txn_type = "debit"
        classification = "expense"

    title = text[:80]
    cat_result = expense_brain.run(
        db,
        user_id,
        {
            "merchant_hint": text,
            "amount": amount,
            "transaction_type": txn_type,
            "occurred_at": datetime.utcnow().isoformat(),
        },
    )

    return {
        "title": title,
        "amount": amount,
        "category": cat_result.get("category", "Other"),
        "classification": cat_result.get("classification", classification),
        "transaction_type": txn_type,
        "occurred_at": date.today().isoformat(),
        "normalized_merchant": cat_result.get("normalized_merchant"),
        "confidence": cat_result.get("confidence", 0.6),
    }
