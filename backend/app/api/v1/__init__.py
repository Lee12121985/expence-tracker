from app.api.v1.agents import router as agents_router
from app.api.v1.reminders import router as reminders_router
from app.api.v1.reports import router as reports_router
from app.api.v1.summary import router as summary_router
from app.api.v1.transactions import router as transactions_router

__all__ = [
    "agents_router",
    "reminders_router",
    "reports_router",
    "summary_router",
    "transactions_router",
]
