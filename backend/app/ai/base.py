from dataclasses import dataclass
from typing import Protocol


@dataclass
class CategorizeInput:
    amount: float
    merchant_hint: str | None
    sms_excerpt: str | None
    transaction_type: str
    occurred_at: str
    default_category: str | None = None
    default_classification: str | None = None


CLASSIFICATIONS = frozenset(
    {"expense", "salary", "transfer", "refund", "emi", "investment"}
)


@dataclass
class CategorizeResult:
    category: str
    subcategory: str | None
    normalized_merchant: str | None
    classification: str
    is_expense: bool
    confidence: float


class AIProvider(Protocol):
    def categorize_batch(
        self, items: list[CategorizeInput], few_shot_examples: list[dict] | None = None
    ) -> list[CategorizeResult]:
        ...
