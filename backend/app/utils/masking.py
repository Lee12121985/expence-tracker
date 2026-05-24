import re

# Account numbers: A/C xx1234, A/c *1234, ending 1234
ACCOUNT_PATTERNS = [
    (re.compile(r"\b(?:A/?C|Acct|Account)\s*(?:No\.?|#)?\s*[*Xx]{0,6}\d{4,12}\b", re.I), "A/C ****"),
    (re.compile(r"\b(?:ending|ends)\s+(?:with\s+)?[*Xx]*(\d{4})\b", re.I), r"ending ****\1"),
    (re.compile(r"\b\d{10,18}\b"), "********"),
]

CARD_PATTERN = re.compile(r"\b(?:\d{4}[\s-]?){3}\d{4}\b")

UPI_PATTERN = re.compile(
    r"\b([a-z0-9.\-_]+@[a-z]+|[a-z0-9]+@[a-z]+)\b", re.I
)

PHONE_PATTERN = re.compile(r"\b(?:\+91[\s-]?)?[6-9]\d{9}\b")

IFSC_PATTERN = re.compile(r"\b[A-Z]{4}0[A-Z0-9]{6}\b")

REF_PATTERN = re.compile(
    r"\b(?:ref|reference|txn|upi|utr|imps|neft)\s*(?:no\.?|#|:)?\s*[A-Z0-9]{8,22}\b",
    re.I,
)


def mask_sensitive_text(text: str | None) -> str | None:
    """Mask account numbers, cards, UPI IDs, phones, and refs before AI processing."""
    if not text:
        return text

    masked = text
    for pattern, replacement in ACCOUNT_PATTERNS:
        masked = pattern.sub(replacement, masked)

    masked = CARD_PATTERN.sub("****-****-****-****", masked)
    masked = UPI_PATTERN.sub(lambda m: _mask_upi(m.group(0)), masked)
    masked = PHONE_PATTERN.sub("**********", masked)
    masked = IFSC_PATTERN.sub("XXXX0XXXXXX", masked)
    masked = REF_PATTERN.sub(lambda m: m.group(0).split()[0] + " [MASKED]", masked)

    return masked


def _mask_upi(upi: str) -> str:
    if "@" in upi:
        local, domain = upi.split("@", 1)
        if len(local) <= 2:
            return f"**@{domain}"
        return f"{local[0]}***{local[-1]}@{domain}"
    return "***"
