from datetime import datetime, timedelta
from decimal import Decimal

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from ..models.agent import UserAgent
from ..models.trade import Trade


async def calculate_monthly_performance_fees(db: AsyncSession):
    """Calculate performance fees for all agents. Run on the 1st of each month."""
    result = await db.execute(
        select(UserAgent).where(UserAgent.deployment_status == "running")
    )
    agents = result.scalars().all()

    last_month_start = datetime.utcnow().replace(day=1) - timedelta(days=1)
    last_month_start = last_month_start.replace(day=1)

    for agent in agents:
        profit_result = await db.execute(
            select(func.sum(Trade.pnl)).where(
                Trade.agent_id == agent.agent_id,
                Trade.created_at >= last_month_start,
                Trade.pnl > 0,
            )
        )
        total_profit = profit_result.scalar() or Decimal(0)

        if total_profit > 0:
            fee_pct = Decimal(agent.config.get("performance_fee_pct", 10)) / 100
            fee_amount = total_profit * fee_pct

            # TODO: create fee record in performance_fees table
            # TODO: charge via Stripe
            print(
                f"Agent {agent.agent_id}: profit={total_profit}, fee={fee_amount}"
            )

    await db.commit()
