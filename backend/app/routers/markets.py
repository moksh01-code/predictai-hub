from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..auth import get_current_user
from ..database import get_db
from ..models.market import Market
from ..models.trade import ArbitrageOpportunity, MatchedEvent

router = APIRouter()


@router.get("/")
async def list_markets(
    platform: str | None = None,
    category: str | None = None,
    active_only: bool = True,
    limit: int = Query(default=50, le=200),
    db: AsyncSession = Depends(get_db),
):
    query = select(Market)
    if platform:
        query = query.where(Market.platform == platform)
    if category:
        query = query.where(Market.category == category)
    if active_only:
        query = query.where(Market.is_active == True)
    query = query.limit(limit)

    result = await db.execute(query)
    markets = result.scalars().all()
    return {"markets": markets, "total": len(markets)}


@router.get("/arbitrage")
async def get_arbitrage_opportunities(
    min_profit: float = Query(default=0.02),
    user_id: str = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(ArbitrageOpportunity)
        .where(
            ArbitrageOpportunity.status == "active",
            ArbitrageOpportunity.net_profit_pct >= min_profit,
        )
        .order_by(ArbitrageOpportunity.net_profit_pct.desc())
        .limit(50)
    )
    opportunities = result.scalars().all()
    return {
        "opportunities": opportunities,
        "total_opportunities": len(opportunities),
    }
