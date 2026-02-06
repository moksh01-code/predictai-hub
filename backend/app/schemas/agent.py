from pydantic import BaseModel


class AgentConfig(BaseModel):
    capital_allocation: float
    max_position_size: float = 0.15
    risk_level: str = "moderate"
    platforms: list[str] = ["polymarket", "kalshi"]
    min_profit_threshold: float = 0.025
    max_daily_loss_pct: float = 0.05
    auto_compound: bool = True


class DeployAgentRequest(BaseModel):
    agent_type: str
    config: AgentConfig


class DeployAgentResponse(BaseModel):
    agent_id: str
    status: str


class AgentStatusResponse(BaseModel):
    agent_id: str
    agent_type: str
    agent_name: str
    status: str
    health_status: str
    current_capital: float
    total_pnl: float
    total_pnl_pct: float
    win_rate: float
    sharpe_ratio: float
    total_trades: int

    class Config:
        from_attributes = True


class AgentPerformanceResponse(BaseModel):
    agent_id: str
    period: str
    total_return_pct: float
    win_rate: float
    sharpe_ratio: float
    max_drawdown_pct: float
    total_trades: int
    daily_returns: list[float] = []
    equity_curve: list[dict] = []
