from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.agents.controller import invoke_agent
from app.database import get_db
from app.dependencies import get_user_id
from app.schemas.transaction import AgentInvokeRequest, AgentInvokeResponse

router = APIRouter(prefix="/v1/agents", tags=["agents"])


@router.post("/invoke", response_model=AgentInvokeResponse)
def post_invoke(
    payload: AgentInvokeRequest,
    db: Session = Depends(get_db),
    user_id: str = Depends(get_user_id),
) -> AgentInvokeResponse:
    return invoke_agent(db, user_id, payload.agent, payload.payload)
