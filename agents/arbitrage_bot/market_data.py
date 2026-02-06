import asyncio
import json
from datetime import datetime

import redis.asyncio as redis


class MarketDataAggregator:
    """Aggregates real-time market data from multiple prediction market sources."""

    def __init__(self, redis_url: str = "redis://localhost:6379/0"):
        self.redis_client = redis.from_url(redis_url)

    async def cache_market_update(
        self, platform: str, market_id: str, data: dict
    ) -> None:
        """Cache a market price update in Redis with 5 second TTL."""
        cache_key = f"market:{platform}:{market_id}"
        normalized = self._normalize(platform, data)
        await self.redis_client.setex(cache_key, 5, json.dumps(normalized))

    async def get_cached_price(self, platform: str, market_id: str) -> dict | None:
        """Retrieve cached market data."""
        cache_key = f"market:{platform}:{market_id}"
        data = await self.redis_client.get(cache_key)
        if data:
            return json.loads(data)
        return None

    def _normalize(self, platform: str, data: dict) -> dict:
        """Normalize different platform formats to a common schema."""
        yes_price = data.get("yes_price", 0.5)
        no_price = data.get("no_price", 0.5)

        # Kalshi uses cents
        if platform == "kalshi":
            yes_price = yes_price / 100
            no_price = no_price / 100

        return {
            "platform": platform,
            "market_id": data.get("market_id", ""),
            "event_name": data.get("question", ""),
            "yes_price": yes_price,
            "no_price": no_price,
            "volume_24h": data.get("volume", 0),
            "liquidity": data.get("liquidity", 0),
            "timestamp": datetime.utcnow().isoformat(),
        }
