from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..auth import get_current_user
from ..database import get_db
from ..models.trade import Trade

router = APIRouter()


@router.get("/")
async def list_trades(
    agent_id: str | None = None,
    status: str | None = None,
    limit: int = Query(default=50, le=200),
    user_id: str = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    query = select(Trade).where(Trade.user_id == user_id)
    if agent_id:
        query = query.where(Trade.agent_id == agent_id)
    if status:
        query = query.where(Trade.status == status)
    query = query.order_by(Trade.created_at.desc()).limit(limit)

    result = await db.execute(query)
    trades = result.scalars().all()
    return {"trades": trades, "total": len(trades)}


@router.get("/{trade_id}")
async def get_trade(
    trade_id: str,
    user_id: str = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Trade).where(
            Trade.trade_id == trade_id,
            Trade.user_id == user_id,
        )
    )
    trade = result.scalar_one_or_none()
    if not trade:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Trade not found")
    return trade
