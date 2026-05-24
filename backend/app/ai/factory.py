from app.ai.base import AIProvider
from app.ai.openai_provider import get_openai_provider
from app.ai.rules_provider import get_rules_provider
from app.config import settings


def get_ai_provider() -> AIProvider:
    if settings.ai_provider == "openai":
        provider = get_openai_provider()
        if provider:
            return provider
    return get_rules_provider()
