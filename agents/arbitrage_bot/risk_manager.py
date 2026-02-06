from dataclasses import dataclass


@dataclass
class RiskCheck:
    name: str
    passed: bool
    message: str = ""


@dataclass
class RiskCheckResult:
    allowed: bool
    failed_checks: list[RiskCheck]


class RiskManager:
    """Enforces risk limits before trade execution."""

    def check_trade_allowed(
        self,
        current_capital: float,
        trade_amount: float,
        open_positions_value: float,
        daily_pnl: float,
        config: dict,
    ) -> RiskCheckResult:
        checks = [
            self._check_position_limit(
                current_capital, trade_amount, open_positions_value,
                config.get("max_position_size", 0.20),
            ),
            self._check_daily_loss_limit(
                current_capital, daily_pnl,
                config.get("max_daily_loss_pct", 0.05),
            ),
            self._check_capital_available(current_capital, trade_amount),
        ]

        failed = [c for c in checks if not c.passed]
        return RiskCheckResult(allowed=len(failed) == 0, failed_checks=failed)

    def _check_position_limit(
        self,
        capital: float,
        trade_amount: float,
        open_value: float,
        max_pct: float,
    ) -> RiskCheck:
        max_allowed = capital * max_pct
        if open_value + trade_amount > max_allowed:
            return RiskCheck(
                name="position_limit",
                passed=False,
                message=f"Would exceed position limit of ${max_allowed:,.2f}",
            )
        return RiskCheck(name="position_limit", passed=True)

    def _check_daily_loss_limit(
        self, capital: float, daily_pnl: float, max_loss_pct: float
    ) -> RiskCheck:
        max_loss = capital * max_loss_pct
        if daily_pnl < -max_loss:
            return RiskCheck(
                name="daily_loss",
                passed=False,
                message=f"Daily loss limit reached: ${abs(daily_pnl):,.2f}",
            )
        return RiskCheck(name="daily_loss", passed=True)

    def _check_capital_available(
        self, capital: float, trade_amount: float
    ) -> RiskCheck:
        if trade_amount > capital:
            return RiskCheck(
                name="capital_available",
                passed=False,
                message=f"Insufficient capital: need ${trade_amount:,.2f}, have ${capital:,.2f}",
            )
        return RiskCheck(name="capital_available", passed=True)
