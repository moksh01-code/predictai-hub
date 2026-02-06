import asyncio
from datetime import datetime
from typing import Optional

import httpx


class ArbitrageDetector:
    """Core arbitrage detection engine for prediction markets."""

    def __init__(self):
        self.platforms = {
            "polymarket": "https://gamma-api.polymarket.com",
            "kalshi": "https://api.kalshi.com/trade-api/v2",
            "manifold": "https://api.manifold.markets/v0",
        }
        self.min_profit_threshold = 0.02  # 2%
        self.fee_structure = {
            "polymarket": 0.02,
            "kalshi": 0.07,
            "predictit": 0.10,
            "manifold": 0.0,
        }
        self.client = httpx.AsyncClient(timeout=10.0)

    async def fetch_polymarket_markets(self) -> list[dict]:
        url = f"{self.platforms['polymarket']}/markets"
        response = await self.client.get(url, params={"active": "true", "limit": 100})
        return response.json()

    async def fetch_kalshi_markets(self) -> list[dict]:
        url = f"{self.platforms['kalshi']}/markets"
        response = await self.client.get(url, params={"status": "open", "limit": 100})
        return response.json().get("markets", [])

    async def fetch_manifold_markets(self) -> list[dict]:
        url = f"{self.platforms['manifold']}/markets"
        response = await self.client.get(url, params={"limit": 100})
        return response.json()

    async def fetch_all_markets(self) -> dict:
        results = await asyncio.gather(
            self.fetch_polymarket_markets(),
            self.fetch_kalshi_markets(),
            self.fetch_manifold_markets(),
            return_exceptions=True,
        )
        return {
            "polymarket": results[0] if not isinstance(results[0], Exception) else [],
            "kalshi": results[1] if not isinstance(results[1], Exception) else [],
            "manifold": results[2] if not isinstance(results[2], Exception) else [],
        }

    def match_events(self, markets_data: dict) -> list[dict]:
        """Match identical events across platforms using keyword overlap."""
        matched = []
        poly_markets = markets_data.get("polymarket", [])
        kalshi_markets = markets_data.get("kalshi", [])

        for pm in poly_markets:
            pm_question = pm.get("question", "").lower()
            for km in kalshi_markets:
                km_title = km.get("title", "").lower()
                if self._questions_match(pm_question, km_title):
                    matched.append(
                        {"polymarket": pm, "kalshi": km, "match_confidence": 0.9}
                    )
        return matched

    def _questions_match(self, q1: str, q2: str) -> bool:
        keywords_q1 = set(q1.split())
        keywords_q2 = set(q2.split())
        if not keywords_q1 or not keywords_q2:
            return False
        overlap = len(keywords_q1 & keywords_q2) / max(len(keywords_q1), len(keywords_q2))
        return overlap > 0.6

    def calculate_arbitrage(self, matched_event: dict) -> Optional[dict]:
        pm = matched_event["polymarket"]
        km = matched_event["kalshi"]

        pm_yes = pm.get("outcomePrices", [0.5, 0.5])[0]
        km_yes = km.get("yes_bid", 50) / 100

        if pm_yes + (1 - km_yes) < 0.98:
            profit = 1 - (pm_yes + (1 - km_yes))
            combined_fees = self.fee_structure["polymarket"] + self.fee_structure["kalshi"]
            return {
                "event_name": pm.get("question"),
                "buy_platform": "polymarket",
                "sell_platform": "kalshi",
                "buy_price": pm_yes,
                "sell_price": 1 - km_yes,
                "gross_profit_pct": profit * 100,
                "net_profit_pct": (profit - combined_fees) * 100,
                "discovered_at": datetime.utcnow().isoformat(),
            }
        return None

    async def scan_for_opportunities(self) -> list[dict]:
        markets_data = await self.fetch_all_markets()
        matched_events = self.match_events(markets_data)

        opportunities = []
        for event in matched_events:
            arb = self.calculate_arbitrage(event)
            if arb and arb["net_profit_pct"] > self.min_profit_threshold:
                opportunities.append(arb)

        return sorted(opportunities, key=lambda x: x["net_profit_pct"], reverse=True)


async def main():
    detector = ArbitrageDetector()
    while True:
        opportunities = await detector.scan_for_opportunities()
        print(f"Found {len(opportunities)} arbitrage opportunities")
        for opp in opportunities:
            print(f"  {opp['event_name']}: {opp['net_profit_pct']:.2f}% profit")
        await asyncio.sleep(10)


if __name__ == "__main__":
    asyncio.run(main())
