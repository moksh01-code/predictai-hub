import uuid
from datetime import datetime

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, Numeric, String, Text
from sqlalchemy.dialects.postgresql import JSON, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..database import Base


class AgentType(Base):
    __tablename__ = "agent_types"

    agent_type_id: Mapped[str] = mapped_column(String(50), primary_key=True)
    agent_name: Mapped[str] = mapped_column(String(100), nullable=False)
    description: Mapped[str | None] = mapped_column(Text)
    category: Mapped[str | None] = mapped_column(String(50))
    base_monthly_price: Mapped[float | None] = mapped_column(Numeric(10, 2))
    performance_fee_pct: Mapped[float | None] = mapped_column(Numeric(5, 2))
    total_deployments: Mapped[int] = mapped_column(Integer, default=0)
    avg_30d_return_pct: Mapped[float | None] = mapped_column(Numeric(8, 4))
    avg_win_rate: Mapped[float | None] = mapped_column(Numeric(5, 4))
    avg_sharpe_ratio: Mapped[float | None] = mapped_column(Numeric(8, 4))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user_agents = relationship("UserAgent", back_populates="agent_type")


class UserAgent(Base):
    __tablename__ = "user_agents"

    agent_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False)
    agent_type_id: Mapped[str] = mapped_column(String(50), ForeignKey("agent_types.agent_type_id"), nullable=False)

    config: Mapped[dict] = mapped_column(JSON, nullable=False)

    initial_capital: Mapped[float] = mapped_column(Numeric(15, 2), nullable=False)
    current_capital: Mapped[float] = mapped_column(Numeric(15, 2), nullable=False)
    total_pnl: Mapped[float] = mapped_column(Numeric(15, 2), default=0)
    total_pnl_pct: Mapped[float] = mapped_column(Numeric(8, 4), default=0)

    container_id: Mapped[str | None] = mapped_column(String(255))
    deployment_status: Mapped[str] = mapped_column(String(20), default="pending")
    health_status: Mapped[str] = mapped_column(String(20), default="unknown")
    last_health_check: Mapped[datetime | None] = mapped_column(DateTime)

    total_trades: Mapped[int] = mapped_column(Integer, default=0)
    winning_trades: Mapped[int] = mapped_column(Integer, default=0)
    win_rate: Mapped[float] = mapped_column(Numeric(5, 4), default=0)
    sharpe_ratio: Mapped[float] = mapped_column(Numeric(8, 4), default=0)
    max_drawdown_pct: Mapped[float] = mapped_column(Numeric(8, 4), default=0)

    deployed_at: Mapped[datetime | None] = mapped_column(DateTime)
    paused_at: Mapped[datetime | None] = mapped_column(DateTime)
    stopped_at: Mapped[datetime | None] = mapped_column(DateTime)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="agents")
    agent_type = relationship("AgentType", back_populates="user_agents")
    trades = relationship("Trade", back_populates="agent")
