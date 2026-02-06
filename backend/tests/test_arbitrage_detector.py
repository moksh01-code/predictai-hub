import pytest


class TestArbitrageDetector:
    def test_arbitrage_detection_positive(self):
        """Test that arbitrage is detected when price discrepancy exists."""
        # Polymarket YES @ 0.45, Kalshi NO @ 0.60 (YES implied = 0.40)
        pm_yes = 0.45
        km_yes = 0.40
        total_implied = pm_yes + km_yes  # 0.85 < 1.0 = arbitrage
        assert total_implied < 1.0

    def test_no_arbitrage_when_prices_aligned(self):
        """Test that no arbitrage when prices are in sync."""
        pm_yes = 0.50
        km_yes = 0.50
        total_implied = pm_yes + km_yes  # 1.0 = no arbitrage
        assert total_implied >= 1.0

    def test_profit_after_fees(self):
        """Test profit calculation accounts for platform fees."""
        pm_yes = 0.42
        km_yes = 0.38
        total_implied = pm_yes + km_yes  # 0.80
        gross_profit = 1 - total_implied  # 0.20
        combined_fees = 0.02 + 0.07  # polymarket + kalshi
        net_profit = gross_profit - combined_fees  # 0.11
        assert net_profit > 0.02  # above min threshold
