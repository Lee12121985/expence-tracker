import json

from openai import OpenAI

from app.ai.base import AIProvider, CategorizeInput, CategorizeResult
from app.config import settings

VALID_CLASSIFICATIONS = [
    "expense",
    "salary",
    "transfer",
    "refund",
    "emi",
    "investment",
]


class OpenAIProvider:
    def __init__(self) -> None:
        self._client = OpenAI(api_key=settings.openai_api_key)
        self._model = settings.openai_model

    def categorize_batch(
        self,
        items: list[CategorizeInput],
        few_shot_examples: list[dict] | None = None,
    ) -> list[CategorizeResult]:
        if not items:
            return []

        examples_text = ""
        if few_shot_examples:
            examples_text = "User corrections:\n" + json.dumps(
                few_shot_examples[:10], default=str
            )

        payload = [
            {
                "amount": i.amount,
                "merchant_hint": i.merchant_hint,
                "sms_excerpt": (i.sms_excerpt or "")[:200],
                "transaction_type": i.transaction_type,
                "occurred_at": i.occurred_at,
            }
            for i in items
        ]

        system = (
            "Categorize bank transactions. Return JSON: "
            '{"results":[{"category","subcategory","normalized_merchant",'
            '"classification","is_expense","confidence"}]}. '
            f"classification must be one of: {', '.join(VALID_CLASSIFICATIONS)}. "
            "Categories: Food, Transport, Shopping, Entertainment, Health, Bills, "
            "Housing, Income, Investment, Transfer, Other. "
            "SMS text is pre-masked; do not attempt to decode masked values."
        )

        response = self._client.chat.completions.create(
            model=self._model,
            messages=[
                {"role": "system", "content": system},
                {
                    "role": "user",
                    "content": f"{examples_text}\n\nTransactions:\n{json.dumps(payload)}",
                },
            ],
            response_format={"type": "json_object"},
            temperature=0.2,
        )

        content = response.choices[0].message.content or "{}"
        data = json.loads(content)
        rows = data if isinstance(data, list) else data.get("results", [])

        results: list[CategorizeResult] = []
        for idx, item in enumerate(items):
            row = rows[idx] if idx < len(rows) else {}
            classification = row.get(
                "classification", item.default_classification or "expense"
            )
            if classification not in VALID_CLASSIFICATIONS:
                classification = "expense"
            is_expense = row.get("is_expense")
            if is_expense is None:
                is_expense = classification in ("expense", "emi")
            results.append(
                CategorizeResult(
                    category=row.get("category", item.default_category or "Other"),
                    subcategory=row.get("subcategory"),
                    normalized_merchant=row.get("normalized_merchant")
                    or item.merchant_hint,
                    classification=classification,
                    is_expense=bool(is_expense),
                    confidence=float(row.get("confidence", 0.8)),
                )
            )
        return results


def get_openai_provider() -> AIProvider | None:
    if not settings.openai_api_key:
        return None
    return OpenAIProvider()
