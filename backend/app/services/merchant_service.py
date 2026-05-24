import hashlib
import re

from sqlalchemy.orm import Session

from app.models.merchant_alias import MerchantAliasModel

# Built-in fallbacks when DB seed not yet loaded
_BUILTIN_ALIASES: dict[str, tuple[str, str | None, str | None]] = {
    "amzn": ("Amazon", "Shopping", "expense"),
    "amazon pay": ("Amazon", "Shopping", "expense"),
    "amazon": ("Amazon", "Shopping", "expense"),
    "amzn pay": ("Amazon Pay", "Shopping", "expense"),
    "flipkart": ("Flipkart", "Shopping", "expense"),
    "swiggy": ("Swiggy", "Food", "expense"),
    "zomato": ("Zomato", "Food", "expense"),
    "uber": ("Uber", "Transport", "expense"),
    "ola": ("Ola", "Transport", "expense"),
    "netflix": ("Netflix", "Entertainment", "expense"),
    "spotify": ("Spotify", "Entertainment", "expense"),
    "paytm": ("Paytm", "Transfer", "transfer"),
    "phonepe": ("PhonePe", "Transfer", "transfer"),
    "gpay": ("Google Pay", "Transfer", "transfer"),
    "google pay": ("Google Pay", "Transfer", "transfer"),
}


def _normalize_key(text: str) -> str:
    return re.sub(r"\s+", " ", text.lower().strip())


def merchant_cache_key(canonical: str) -> str:
    return hashlib.sha256(_normalize_key(canonical).encode()).hexdigest()[:32]


def resolve_merchant(
    db: Session, merchant_hint: str | None, sms_excerpt: str | None = None
) -> tuple[str | None, str | None, str | None]:
    """
    Returns (canonical_merchant, default_category, default_classification).
    """
    raw = merchant_hint or _extract_from_sms(sms_excerpt)
    if not raw:
        return None, None, None

    key = _normalize_key(raw)

    row = (
        db.query(MerchantAliasModel)
        .filter(MerchantAliasModel.alias == key)
        .first()
    )
    if row:
        return row.canonical_merchant, row.default_category, row.default_classification

    # Substring match on aliases
    aliases = db.query(MerchantAliasModel).all()
    for alias_row in aliases:
        if alias_row.alias in key or key in alias_row.alias:
            return (
                alias_row.canonical_merchant,
                alias_row.default_category,
                alias_row.default_classification,
            )

    if key in _BUILTIN_ALIASES:
        c, cat, cls = _BUILTIN_ALIASES[key]
        return c, cat, cls

    for alias, (canonical, cat, cls) in _BUILTIN_ALIASES.items():
        if alias in key:
            return canonical, cat, cls

    return _title_case(raw), None, None


def _extract_from_sms(sms: str | None) -> str | None:
    if not sms:
        return None
    match = re.search(
        r"(?:at|to|from|for)\s+([A-Za-z0-9\s\.\-*]{2,50}?)(?:\s+on|\s+ref|\s+upi|\.|$)",
        sms,
        re.I,
    )
    return match.group(1).strip() if match else None


def _title_case(name: str) -> str:
    return " ".join(w.capitalize() for w in name.split())


def seed_merchant_aliases(db: Session) -> None:
    seeds = [
        ("amazon", "Amazon", "Shopping", "expense"),
        ("amzn", "Amazon", "Shopping", "expense"),
        ("amazon pay", "Amazon Pay", "Shopping", "expense"),
        ("amzn pay", "Amazon Pay", "Shopping", "expense"),
        ("flipkart", "Flipkart", "Shopping", "expense"),
        ("swiggy", "Swiggy", "Food", "expense"),
        ("zomato", "Zomato", "Food", "expense"),
        ("uber", "Uber", "Transport", "expense"),
        ("ola", "Ola", "Transport", "expense"),
        ("netflix", "Netflix", "Entertainment", "expense"),
        ("hdfc", "HDFC Bank", "Transfer", "transfer"),
        ("sbi", "SBI", "Transfer", "transfer"),
        ("icici", "ICICI Bank", "Transfer", "transfer"),
        ("salary", "Salary", "Income", "salary"),
        ("emi", "EMI Payment", "Housing", "emi"),
        ("mutual fund", "Mutual Fund", "Investment", "investment"),
        ("zerodha", "Zerodha", "Investment", "investment"),
        ("groww", "Groww", "Investment", "investment"),
    ]
    for alias, canonical, category, classification in seeds:
        exists = (
            db.query(MerchantAliasModel)
            .filter(MerchantAliasModel.alias == alias)
            .first()
        )
        if not exists:
            db.add(
                MerchantAliasModel(
                    alias=alias,
                    canonical_merchant=canonical,
                    default_category=category,
                    default_classification=classification,
                )
            )
    db.commit()
