from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.agents import budget_predictor, expense_brain, money_mind, receipt_vision
from app.agents import reminder_bot, speak_track, spend_guard, sync_master
from app.schemas.transaction import AgentId, AgentInvokeResponse

_HANDLERS = {
    AgentId.expense_brain: expense_brain.run,
    AgentId.speak_track: speak_track.run,
    AgentId.budget_predictor: budget_predictor.run,
    AgentId.reminder_bot: reminder_bot.run,
    AgentId.receipt_vision: receipt_vision.run,
    AgentId.money_mind: money_mind.run,
    AgentId.spend_guard: spend_guard.run,
    AgentId.sync_master: sync_master.run,
}


def invoke_agent(db: Session, user_id: str, agent: AgentId, payload: dict) -> AgentInvokeResponse:
    handler = _HANDLERS.get(agent)
    if not handler:
        raise HTTPException(status_code=400, detail=f"Unknown agent: {agent}")
    try:
        result = handler(db, user_id, payload or {})
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return AgentInvokeResponse(agent=agent, result=result)
