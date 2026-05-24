from typing import Protocol

from sqlalchemy.orm import Session

from app.schemas.transaction import AgentId


class AgentHandler(Protocol):
    def run(self, db: Session, user_id: str, payload: dict) -> dict: ...


AGENT_NAMES: dict[AgentId, str] = {
    AgentId.expense_brain: "ExpenseBrain",
    AgentId.speak_track: "SpeakTrack",
    AgentId.budget_predictor: "BudgetPredictor",
    AgentId.reminder_bot: "ReminderBot",
    AgentId.receipt_vision: "ReceiptVision",
    AgentId.money_mind: "MoneyMind",
    AgentId.spend_guard: "SpendGuard",
    AgentId.sync_master: "SyncMaster",
}
