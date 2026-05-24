import re

from app.ai.base import AIProvider, CategorizeInput, CategorizeResult

RULES: list[tuple[re.Pattern[str], str, str | None, str]] = [
    (re.compile(r"swiggy|zomato|food|restaurant|cafe", re.I), "Food", "Dining", "expense"),
    (re.compile(r"uber|ola|rapido", re.I), "Travel", None, "expense"),
    (re.compile(r"fuel|petrol|diesel|hpcl|iocl", re.I), "Fuel", None, "expense"),
    (re.compile(r"amazon|flipkart|myntra|shopping", re.I), "Shopping", None, "expense"),
    (re.compile(r"netflix|spotify|prime|hotstar", re.I), "Entertainment", "Subscriptions", "expense"),
    (re.compile(r"hospital|pharmacy|medical", re.I), "Health", None, "expense"),
    (re.compile(r"electricity|recharge|jio|airtel", re.I), "Bills", "Utilities", "expense"),
    (re.compile(r"\bemi\b|loan instalment", re.I), "Housing", "EMI", "emi"),
    (re.compile(r"salary|payroll|stipend", re.I), "Income", "Salary", "salary"),
    (re.compile(r"refund|reversal", re.I), "Income", "Refund", "refund"),
    (re.compile(r"mutual fund|sip|zerodha|groww|invest", re.I), "Investment", None, "investment"),
    (re.compile(r"transfer|upi|neft|imps|paytm|phonepe|gpay", re.I), "Transfer", "UPI", "transfer"),
]


class RulesProvider:
    def categorize_batch(
        self,
        items: list[CategorizeInput],
        few_shot_examples: list[dict] | None = None,
    ) -> list[CategorizeResult]:
        results: list[CategorizeResult] = []
        for item in items:
            text = " ".join(
                filter(
                    None,
                    [item.merchant_hint or "", item.sms_excerpt or "", item.transaction_type],
                )
            )
            category = item.default_category or "Other"
            subcategory = None
            classification = item.default_classification or "expense"
            is_expense = _is_expense_for_classification(classification)
            confidence = 0.55

            if item.transaction_type == "credit" and classification == "expense":
                classification = "refund"
                category = "Income"
                is_expense = False
                confidence = 0.7

            for pattern, cat, sub, cls in RULES:
                if pattern.search(text):
                    category = cat
                    subcategory = sub
                    classification = cls
                    is_expense = _is_expense_for_classification(cls)
                    confidence = 0.72
                    break

            if few_shot_examples:
                for ex in few_shot_examples:
                    hint = (ex.get("merchant_hint") or "").lower()
                    if hint and hint in text.lower():
                        category = ex.get("category", category)
                        subcategory = ex.get("subcategory", subcategory)
                        classification = ex.get("classification", classification)
                        is_expense = _is_expense_for_classification(classification)
                        confidence = 0.85
                        break

            results.append(
                CategorizeResult(
                    category=category,
                    subcategory=subcategory,
                    normalized_merchant=item.merchant_hint,
                    classification=classification,
                    is_expense=is_expense,
                    confidence=confidence,
                )
            )
        return results


def _is_expense_for_classification(classification: str) -> bool:
    return classification in ("expense", "emi")


def get_rules_provider() -> AIProvider:
    return RulesProvider()
