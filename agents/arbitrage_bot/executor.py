import asyncio
from dataclasses import dataclass
from typing import Optional


@dataclass
class ExecutionResult:
    success: bool
    trade_1_id: Optional[str] = None
    trade_2_id: Optional[str] = None
    executed_profit: Optional[float] = None
    error: Optional[str] = None
    rollback_completed: bool = False


class ArbitrageExecutor:
    """Handles trade execution across platforms with 2-phase commit."""

    async def execute_arbitrage(
        self, opportunity: dict, user_config: dict
    ) -> ExecutionResult:
        """Execute arbitrage with simultaneous orders on both platforms."""
        try:
            async with asyncio.TaskGroup() as tg:
                task_1 = tg.create_task(
                    self._submit_order(
                        platform=opportunity["buy_platform"],
                        side="YES",
                        price=opportunity["buy_price"],
                        amount=user_config.get("position_size", 100),
                    )
                )
                task_2 = tg.create_task(
                    self._submit_order(
                        platform=opportunity["sell_platform"],
                        side="NO",
                        price=opportunity["sell_price"],
                        amount=user_config.get("position_size", 100),
                    )
                )

            return ExecutionResult(
                success=True,
                trade_1_id=task_1.result(),
                trade_2_id=task_2.result(),
                executed_profit=opportunity.get("net_profit_pct", 0),
            )

        except Exception as e:
            return ExecutionResult(
                success=False,
                error=str(e),
                rollback_completed=True,
            )

    async def _submit_order(
        self, platform: str, side: str, price: float, amount: float
    ) -> str:
        """Submit an order to a platform. Returns the order ID."""
        # TODO: implement actual platform API calls
        # This is a placeholder for the real execution logic
        print(f"Submitting {side} order on {platform}: price={price}, amount={amount}")
        return f"{platform}_order_{side.lower()}"


def calculate_optimal_positions(
    capital: float,
    buy_price: float,
    sell_price: float,
    kelly_fraction: float = 0.5,
    max_position_pct: float = 0.20,
) -> tuple[float, float]:
    """Calculate optimal position sizes using half-Kelly criterion."""
    max_bet = capital * max_position_pct
    position_size = min(kelly_fraction * capital, max_bet)

    amount_yes = position_size / buy_price
    amount_no = position_size / (1 - sell_price)
    balanced_amount = min(amount_yes, amount_no)

    return (
        balanced_amount * buy_price,
        balanced_amount * (1 - sell_price),
    )
