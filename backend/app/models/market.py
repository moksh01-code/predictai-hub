from datetime import datetime

from sqlalchemy import Boolean, DateTime, Numeric, String, Text
from sqlalchemy.dialects.postgresql import ARRAY
from sqlalchemy.orm import Mapped, mapped_column

from ..database import Base


class Market(Base):
    __tablename__ = "markets"

    market_id: Mapped[str] = mapped_column(String(255), primary_key=True)
    platform: Mapped[str] = mapped_column(String(50), nullable=False)
    question: Mapped[str] = mapped_column(Text, nullable=False)
    category: Mapped[str | None] = mapped_column(String(100))
    subcategory: Mapped[str | None] = mapped_column(String(100))

    yes_price: Mapped[float | None] = mapped_column(Numeric(10, 8))
    no_price: Mapped[float | None] = mapped_column(Numeric(10, 8))
    last_price_update: Mapped[datetime | None] = mapped_column(DateTime)

    volume_24h: Mapped[float | None] = mapped_column(Numeric(18, 2))
    total_volume: Mapped[float | None] = mapped_column(Numeric(18, 2))
    liquidity: Mapped[float | None] = mapped_column(Numeric(18, 2))
    open_interest: Mapped[float | None] = mapped_column(Numeric(18, 2))

    start_date: Mapped[datetime | None] = mapped_column(DateTime)
    end_date: Mapped[datetime | None] = mapped_column(DateTime)
    resolved_at: Mapped[datetime | None] = mapped_column(DateTime)
    resolution: Mapped[str | None] = mapped_column(String(10))

    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    is_tradable: Mapped[bool] = mapped_column(Boolean, default=True)

    market_url: Mapped[str | None] = mapped_column(Text)
    image_url: Mapped[str | None] = mapped_column(Text)
    tags: Mapped[list[str] | None] = mapped_column(ARRAY(String))

    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class MarketPrice(Base):
    __tablename__ = "market_prices"

    market_id: Mapped[str] = mapped_column(String(255), primary_key=True)
    platform: Mapped[str] = mapped_column(String(50), nullable=False)
    timestamp: Mapped[datetime] = mapped_column(DateTime, primary_key=True)

    yes_price: Mapped[float | None] = mapped_column(Numeric(10, 8))
    no_price: Mapped[float | None] = mapped_column(Numeric(10, 8))
    volume_1h: Mapped[float | None] = mapped_column(Numeric(18, 2))
    liquidity: Mapped[float | None] = mapped_column(Numeric(18, 2))
