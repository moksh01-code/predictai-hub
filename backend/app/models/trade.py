import uuid
from datetime import datetime

from sqlalchemy import Boolean, DateTime, ForeignKey, Numeric, String, Text
from sqlalchemy.dialects.postgresql import JSON, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..database import Base


class MatchedEvent(Base):
    __tablename__ = "matched_events"

    matched_event_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    canonical_question: Mapped[str] = mapped_column(Text, nullable=False)
    category: Mapped[str | None] = mapped_column(String(100))
    platforms: Mapped[dict] = mapped_column(JSON, nullable=False)
    match_confidence: Mapped[float | None] = mapped_column(Numeric(5, 4))
    end_date: Mapped[datetime | None] = mapped_column(DateTime)
    resolution: Mapped[str | None] = mapped_column(String(10))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    opportunities = relationship("ArbitrageOpportunity", back_populates="matched_event")


class ArbitrageOpportunity(Base):
    __tablename__ = "arbitrage_opportunities"

    opportunity_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    matched_event_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), ForeignKey("matched_events.matched_event_id"))

    buy_platform: Mapped[str] = mapped_column(String(50), nullable=False)
    sell_platform: Mapped[str] = mapped_column(String(50), nullable=False)
    buy_price: Mapped[float] = mapped_column(Numeric(10, 8), nullable=False)
    sell_price: Mapped[float] = mapped_column(Numeric(10, 8), nullable=False)

    gross_profit_pct: Mapped[float | None] = mapped_column(Numeric(8, 4))
    net_profit_pct: Mapped[float | None] = mapped_column(Numeric(8, 4))
    available_liquidity: Mapped[float | None] = mapped_column(Numeric(18, 2))

    status: Mapped[str] = mapped_column(String(20), default="active")
    executed_by_agent_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), ForeignKey("user_agents.agent_id"))
    executed_at: Mapped[datetime | None] = mapped_column(DateTime)

    discovered_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    matched_event = relationship("MatchedEvent", back_populates="opportunities")


class Trade(Base):
    __tablename__ = "trades"

    trade_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    agent_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("user_agents.agent_id", ondelete="CASCADE"), nullable=False)
    user_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False)
    market_id: Mapped[str] = mapped_column(String(255), ForeignKey("markets.market_id"), nullable=False)
    platform: Mapped[str] = mapped_column(String(50), nullable=False)

    side: Mapped[str] = mapped_column(String(10), nullable=False)
    trade_type: Mapped[str] = mapped_column(String(20), nullable=False)

    shares: Mapped[float] = mapped_column(Numeric(18, 8), nullable=False)
    avg_price: Mapped[float] = mapped_column(Numeric(10, 8), nullable=False)
    notional_value: Mapped[float] = mapped_column(Numeric(15, 2), nullable=False)

    platform_fee: Mapped[float] = mapped_column(Numeric(15, 2), default=0)
    gas_fee: Mapped[float] = mapped_column(Numeric(15, 2), default=0)
    total_fee: Mapped[float] = mapped_column(Numeric(15, 2), default=0)

    paired_trade_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), ForeignKey("trades.trade_id"))
    status: Mapped[str] = mapped_column(String(20), default="pending")
    order_id: Mapped[str | None] = mapped_column(String(255))
    fills: Mapped[dict | None] = mapped_column(JSON)

    pnl: Mapped[float | None] = mapped_column(Numeric(15, 2))
    pnl_pct: Mapped[float | None] = mapped_column(Numeric(8, 4))

    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    filled_at: Mapped[datetime | None] = mapped_column(DateTime)
    closed_at: Mapped[datetime | None] = mapped_column(DateTime)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    agent = relationship("UserAgent", back_populates="trades")
