from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..auth import get_current_user
from ..database import get_db
from ..models.agent import AgentType, UserAgent
from ..schemas.agent import AgentStatusResponse, DeployAgentRequest, DeployAgentResponse

router = APIRouter()


@router.get("/types")
async def list_agent_types(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(AgentType).where(AgentType.is_active == True))
    agent_types = result.scalars().all()
    return {"agent_types": agent_types}


@router.post("/deploy", response_model=DeployAgentResponse)
async def deploy_agent(
    request: DeployAgentRequest,
    user_id: str = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    # Verify agent type exists
    result = await db.execute(
        select(AgentType).where(AgentType.agent_type_id == request.agent_type)
    )
    agent_type = result.scalar_one_or_none()
    if not agent_type:
        raise HTTPException(status_code=404, detail="Agent type not found")

    # Check user's agent limit
    result = await db.execute(
        select(UserAgent).where(
            UserAgent.user_id == user_id,
            UserAgent.deployment_status.in_(["running", "deploying"]),
        )
    )
    active_agents = result.scalars().all()
    # TODO: check against user's max_active_agents

    agent = UserAgent(
        user_id=user_id,
        agent_type_id=request.agent_type,
        config=request.config.model_dump(),
        initial_capital=request.config.capital_allocation,
        current_capital=request.config.capital_allocation,
        deployment_status="deploying",
        deployed_at=datetime.utcnow(),
    )
    db.add(agent)
    await db.commit()
    await db.refresh(agent)

    # TODO: trigger actual container deployment via deployment manager

    return DeployAgentResponse(
        agent_id=str(agent.agent_id),
        status="deploying",
    )


@router.get("/", response_model=dict)
async def list_agents(
    user_id: str = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(UserAgent).where(UserAgent.user_id == user_id)
    )
    agents = result.scalars().all()
    return {"agents": agents}


@router.get("/{agent_id}/status", response_model=AgentStatusResponse)
async def get_agent_status(
    agent_id: str,
    user_id: str = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(UserAgent).where(
            UserAgent.agent_id == agent_id,
            UserAgent.user_id == user_id,
        )
    )
    agent = result.scalar_one_or_none()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")

    return AgentStatusResponse(
        agent_id=str(agent.agent_id),
        agent_type=agent.agent_type_id,
        agent_name=agent.agent_type_id,
        status=agent.deployment_status,
        health_status=agent.health_status,
        current_capital=float(agent.current_capital),
        total_pnl=float(agent.total_pnl),
        total_pnl_pct=float(agent.total_pnl_pct),
        win_rate=float(agent.win_rate),
        sharpe_ratio=float(agent.sharpe_ratio),
        total_trades=agent.total_trades,
    )


@router.post("/{agent_id}/stop")
async def stop_agent(
    agent_id: str,
    user_id: str = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(UserAgent).where(
            UserAgent.agent_id == agent_id,
            UserAgent.user_id == user_id,
        )
    )
    agent = result.scalar_one_or_none()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")

    agent.deployment_status = "stopped"
    agent.stopped_at = datetime.utcnow()
    await db.commit()

    # TODO: stop actual container via deployment manager

    return {"status": "stopped", "agent_id": agent_id}
