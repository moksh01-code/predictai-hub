from pydantic import BaseModel


class TradeResponse(BaseModel):
    trade_id: str
    agent_id: str
    market_id: str
    platform: str
    side: str
    trade_type: str
    shares: float
    avg_price: float
    notional_value: float
    total_fee: float
    status: str
    pnl: float | None
    pnl_pct: float | None
    created_at: str

    class Config:
        from_attributes = True


class ArbitrageOpportunityResponse(BaseModel):
    event_id: str
    event_name: str
    buy_platform: str
    sell_platform: str
    buy_price: float
    sell_price: float
    profit_pct: float
    expiry_date: str | None
    liquidity: float | None
    confidence_score: float | None


class BacktestRequest(BaseModel):
    strategy: str
    config: dict
    start_date: str
    end_date: str


class BacktestResponse(BaseModel):
    backtest_id: str
    status: str
    results: dict | None = None
