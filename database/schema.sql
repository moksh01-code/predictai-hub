-- ============================================================================
-- PredictAI Hub - Database Schema
-- PostgreSQL 15 + TimescaleDB Extension
-- Version 1.0 | February 2026
-- ============================================================================

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "timescaledb";

-- ============================================================================
-- 1. USER MANAGEMENT SCHEMA
-- ============================================================================

CREATE TABLE users (
    user_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255),
    
    -- Subscription info
    subscription_tier VARCHAR(20) DEFAULT 'free', -- 'free', 'starter', 'pro', 'elite'
    subscription_status VARCHAR(20) DEFAULT 'active', -- 'active', 'cancelled', 'expired'
    subscription_start_date TIMESTAMP,
    subscription_end_date TIMESTAMP,
    
    -- Billing
    stripe_customer_id VARCHAR(255),
    last_payment_date TIMESTAMP,
    next_billing_date TIMESTAMP,
    
    -- Limits based on tier
    max_active_agents INTEGER DEFAULT 1,
    max_capital_allocation DECIMAL(15, 2) DEFAULT 1000.00,
    
    -- Account status
    email_verified BOOLEAN DEFAULT FALSE,
    kyc_verified BOOLEAN DEFAULT FALSE,
    account_status VARCHAR(20) DEFAULT 'active', -- 'active', 'suspended', 'banned'
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    last_login_at TIMESTAMP,
    
    -- Metadata
    referral_code VARCHAR(50) UNIQUE,
    referred_by_user_id UUID REFERENCES users(user_id),
    total_referrals INTEGER DEFAULT 0,
    
    CONSTRAINT valid_email CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$')
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_subscription_tier ON users(subscription_tier);
CREATE INDEX idx_users_created_at ON users(created_at DESC);

-- ============================================================================
-- 2. USER API KEYS (Encrypted)
-- ============================================================================

CREATE TABLE user_api_keys (
    api_key_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    platform VARCHAR(50) NOT NULL, -- 'polymarket', 'kalshi', 'predictit', 'manifold'
    
    -- Encrypted using KMS
    encrypted_api_key TEXT NOT NULL,
    encrypted_api_secret TEXT,
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    last_used_at TIMESTAMP,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT NOW(),
    expires_at TIMESTAMP,
    
    UNIQUE(user_id, platform)
);

CREATE INDEX idx_api_keys_user_platform ON user_api_keys(user_id, platform);

-- ============================================================================
-- 3. USER WALLETS & BALANCES
-- ============================================================================

CREATE TABLE user_wallets (
    wallet_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    
    -- Wallet details
    wallet_address VARCHAR(255) UNIQUE NOT NULL,
    wallet_type VARCHAR(50) NOT NULL, -- 'metamask', 'coinbase', 'phantom'
    
    -- Balances (updated periodically)
    total_balance DECIMAL(18, 8) DEFAULT 0,
    available_balance DECIMAL(18, 8) DEFAULT 0,
    locked_balance DECIMAL(18, 8) DEFAULT 0,
    
    -- Status
    is_primary BOOLEAN DEFAULT FALSE,
    is_verified BOOLEAN DEFAULT FALSE,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT NOW(),
    last_balance_update TIMESTAMP,
    
    UNIQUE(user_id, wallet_address)
);

CREATE INDEX idx_wallets_user ON user_wallets(user_id);
CREATE INDEX idx_wallets_address ON user_wallets(wallet_address);

-- ============================================================================
-- 4. AGENTS SCHEMA
-- ============================================================================

CREATE TABLE agent_types (
    agent_type_id VARCHAR(50) PRIMARY KEY,
    agent_name VARCHAR(100) NOT NULL,
    description TEXT,
    category VARCHAR(50), -- 'arbitrage', 'sports', 'politics', 'crypto', 'economics'
    
    -- Pricing
    base_monthly_price DECIMAL(10, 2),
    performance_fee_pct DECIMAL(5, 2), -- e.g., 15.00 for 15%
    
    -- Performance stats (global)
    total_deployments INTEGER DEFAULT 0,
    avg_30d_return_pct DECIMAL(8, 4),
    avg_win_rate DECIMAL(5, 4),
    avg_sharpe_ratio DECIMAL(8, 4),
    
    -- Metadata
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Insert default agent types
INSERT INTO agent_types (agent_type_id, agent_name, description, category, base_monthly_price, performance_fee_pct) VALUES
('arbitrage_max', 'ArbitrageMax Pro', 'Multi-platform arbitrage specialist', 'arbitrage', 0, 10.00),
('sports_edge', 'SportsEdge AI', 'Sports betting specialist with sportsbook integration', 'sports', 0, 15.00),
('crypto_pulse', 'CryptoPulse Agent', 'Cryptocurrency price prediction specialist', 'crypto', 0, 15.00),
('politics_pro', 'PoliticsPro Agent', 'Election and political event specialist', 'politics', 0, 12.00),
('whale_tracker', 'Whale Tracker', 'Copy-trades top performers', 'arbitrage', 0, 20.00);

CREATE TABLE user_agents (
    agent_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    agent_type_id VARCHAR(50) NOT NULL REFERENCES agent_types(agent_type_id),
    
    -- Configuration
    config JSONB NOT NULL,
    /* Example config:
    {
        "capital_allocation": 5000,
        "max_position_size_pct": 0.15,
        "risk_level": "moderate",
        "platforms": ["polymarket", "kalshi"],
        "min_profit_threshold": 0.025,
        "max_daily_loss_pct": 0.05,
        "auto_compound": true
    }
    */
    
    -- Capital tracking
    initial_capital DECIMAL(15, 2) NOT NULL,
    current_capital DECIMAL(15, 2) NOT NULL,
    total_pnl DECIMAL(15, 2) DEFAULT 0,
    total_pnl_pct DECIMAL(8, 4) DEFAULT 0,
    
    -- Deployment info
    container_id VARCHAR(255),
    deployment_status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'deploying', 'running', 'paused', 'stopped', 'failed'
    last_health_check TIMESTAMP,
    health_status VARCHAR(20) DEFAULT 'unknown', -- 'healthy', 'degraded', 'unhealthy', 'unknown'
    
    -- Performance metrics (cached)
    total_trades INTEGER DEFAULT 0,
    winning_trades INTEGER DEFAULT 0,
    win_rate DECIMAL(5, 4) DEFAULT 0,
    sharpe_ratio DECIMAL(8, 4) DEFAULT 0,
    max_drawdown_pct DECIMAL(8, 4) DEFAULT 0,
    
    -- Timestamps
    deployed_at TIMESTAMP,
    paused_at TIMESTAMP,
    stopped_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_user_agents_user ON user_agents(user_id);
CREATE INDEX idx_user_agents_status ON user_agents(deployment_status);
CREATE INDEX idx_user_agents_type ON user_agents(agent_type_id);
CREATE INDEX idx_user_agents_health ON user_agents(health_status);

-- ============================================================================
-- 5. MARKETS DATA SCHEMA
-- ============================================================================

CREATE TABLE markets (
    market_id VARCHAR(255) PRIMARY KEY,
    platform VARCHAR(50) NOT NULL, -- 'polymarket', 'kalshi', 'predictit', 'manifold'
    
    -- Market details
    question TEXT NOT NULL,
    category VARCHAR(100),
    subcategory VARCHAR(100),
    
    -- Pricing (current snapshot)
    yes_price DECIMAL(10, 8),
    no_price DECIMAL(10, 8),
    last_price_update TIMESTAMP,
    
    -- Volume and liquidity
    volume_24h DECIMAL(18, 2),
    total_volume DECIMAL(18, 2),
    liquidity DECIMAL(18, 2),
    open_interest DECIMAL(18, 2),
    
    -- Market lifecycle
    created_at TIMESTAMP,
    start_date TIMESTAMP,
    end_date TIMESTAMP,
    resolved_at TIMESTAMP,
    resolution VARCHAR(10), -- 'YES', 'NO', 'INVALID', NULL if not resolved
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    is_tradable BOOLEAN DEFAULT TRUE,
    
    -- Metadata
    market_url TEXT,
    image_url TEXT,
    tags TEXT[],
    
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_markets_platform ON markets(platform);
CREATE INDEX idx_markets_category ON markets(category);
CREATE INDEX idx_markets_end_date ON markets(end_date) WHERE is_active = TRUE;
CREATE INDEX idx_markets_volume ON markets(volume_24h DESC) WHERE is_active = TRUE;

-- Market price history (TimescaleDB hypertable)
CREATE TABLE market_prices (
    market_id VARCHAR(255) NOT NULL REFERENCES markets(market_id),
    platform VARCHAR(50) NOT NULL,
    timestamp TIMESTAMP NOT NULL,
    
    -- Prices
    yes_price DECIMAL(10, 8),
    no_price DECIMAL(10, 8),
    
    -- Volume
    volume_1h DECIMAL(18, 2),
    
    -- Liquidity
    liquidity DECIMAL(18, 2),
    
    PRIMARY KEY (market_id, timestamp)
);

-- Convert to TimescaleDB hypertable for efficient time-series queries
SELECT create_hypertable('market_prices', 'timestamp', if_not_exists => TRUE);

CREATE INDEX idx_market_prices_market ON market_prices(market_id, timestamp DESC);

-- ============================================================================
-- 6. MATCHED EVENTS (Cross-platform)
-- ============================================================================

CREATE TABLE matched_events (
    matched_event_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Event details
    canonical_question TEXT NOT NULL,
    category VARCHAR(100),
    
    -- Platforms this event appears on
    platforms JSONB NOT NULL,
    /* Example:
    {
        "polymarket": {"market_id": "abc123", "question": "..."},
        "kalshi": {"market_id": "xyz789", "question": "..."}
    }
    */
    
    -- Matching confidence
    match_confidence DECIMAL(5, 4), -- 0.85 = 85% confident these are same event
    
    -- Event lifecycle
    end_date TIMESTAMP,
    resolved_at TIMESTAMP,
    resolution VARCHAR(10),
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_matched_events_active ON matched_events(is_active, end_date);
CREATE INDEX idx_matched_events_category ON matched_events(category);

-- ============================================================================
-- 7. ARBITRAGE OPPORTUNITIES
-- ============================================================================

CREATE TABLE arbitrage_opportunities (
    opportunity_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    matched_event_id UUID REFERENCES matched_events(matched_event_id),
    
    -- Opportunity details
    buy_platform VARCHAR(50) NOT NULL,
    sell_platform VARCHAR(50) NOT NULL,
    buy_price DECIMAL(10, 8) NOT NULL,
    sell_price DECIMAL(10, 8) NOT NULL,
    
    -- Profitability
    gross_profit_pct DECIMAL(8, 4),
    net_profit_pct DECIMAL(8, 4), -- After fees
    
    -- Liquidity
    available_liquidity DECIMAL(18, 2),
    
    -- Expiry
    opportunity_expires_at TIMESTAMP,
    
    -- Status
    status VARCHAR(20) DEFAULT 'active', -- 'active', 'executed', 'expired', 'invalid'
    
    -- If executed
    executed_by_agent_id UUID REFERENCES user_agents(agent_id),
    executed_at TIMESTAMP,
    
    -- Timestamps
    discovered_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_arb_opportunities_status ON arbitrage_opportunities(status, net_profit_pct DESC);
CREATE INDEX idx_arb_opportunities_matched_event ON arbitrage_opportunities(matched_event_id);
CREATE INDEX idx_arb_opportunities_discovered ON arbitrage_opportunities(discovered_at DESC);

-- ============================================================================
-- 8. TRADES SCHEMA
-- ============================================================================

CREATE TABLE trades (
    trade_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agent_id UUID NOT NULL REFERENCES user_agents(agent_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    
    -- Market details
    market_id VARCHAR(255) NOT NULL REFERENCES markets(market_id),
    platform VARCHAR(50) NOT NULL,
    
    -- Trade details
    side VARCHAR(10) NOT NULL, -- 'YES', 'NO'
    trade_type VARCHAR(20) NOT NULL, -- 'arbitrage', 'value', 'momentum', 'copy_trade'
    
    -- Sizing
    shares DECIMAL(18, 8) NOT NULL,
    avg_price DECIMAL(10, 8) NOT NULL,
    notional_value DECIMAL(15, 2) NOT NULL,
    
    -- Fees
    platform_fee DECIMAL(15, 2) DEFAULT 0,
    gas_fee DECIMAL(15, 2) DEFAULT 0,
    total_fee DECIMAL(15, 2) DEFAULT 0,
    
    -- Related trade (for arbitrage pairs)
    paired_trade_id UUID REFERENCES trades(trade_id),
    
    -- Status
    status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'filled', 'partial_fill', 'cancelled', 'failed'
    
    -- Execution details
    order_id VARCHAR(255), -- Platform's order ID
    fills JSONB, -- Array of partial fills
    
    -- P&L (calculated on resolution or close)
    pnl DECIMAL(15, 2),
    pnl_pct DECIMAL(8, 4),
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT NOW(),
    filled_at TIMESTAMP,
    closed_at TIMESTAMP,
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_trades_agent ON trades(agent_id, created_at DESC);
CREATE INDEX idx_trades_user ON trades(user_id, created_at DESC);
CREATE INDEX idx_trades_market ON trades(market_id);
CREATE INDEX idx_trades_status ON trades(status);
CREATE INDEX idx_trades_type ON trades(trade_type);
CREATE INDEX idx_trades_pnl ON trades(pnl DESC) WHERE pnl IS NOT NULL;

-- ============================================================================
-- 9. AGENT PERFORMANCE HISTORY (Time-series)
-- ============================================================================

CREATE TABLE agent_performance_snapshots (
    snapshot_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agent_id UUID NOT NULL REFERENCES user_agents(agent_id) ON DELETE CASCADE,
    timestamp TIMESTAMP NOT NULL DEFAULT NOW(),
    
    -- Capital
    capital DECIMAL(15, 2),
    
    -- Performance metrics
    total_trades INTEGER,
    trades_today INTEGER,
    win_rate DECIMAL(5, 4),
    
    -- Returns
    daily_pnl DECIMAL(15, 2),
    total_pnl DECIMAL(15, 2),
    total_return_pct DECIMAL(8, 4),
    
    -- Risk metrics
    sharpe_ratio DECIMAL(8, 4),
    max_drawdown_pct DECIMAL(8, 4),
    current_drawdown_pct DECIMAL(8, 4),
    
    -- Position info
    open_positions INTEGER,
    total_exposure DECIMAL(15, 2),
    
    PRIMARY KEY (agent_id, timestamp)
);

-- Convert to hypertable
SELECT create_hypertable('agent_performance_snapshots', 'timestamp', if_not_exists => TRUE);

CREATE INDEX idx_perf_snapshots_agent ON agent_performance_snapshots(agent_id, timestamp DESC);

-- ============================================================================
-- 10. BACKTESTS SCHEMA
-- ============================================================================

CREATE TABLE backtests (
    backtest_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    agent_type_id VARCHAR(50) NOT NULL REFERENCES agent_types(agent_type_id),
    
    -- Configuration
    config JSONB NOT NULL,
    initial_capital DECIMAL(15, 2) NOT NULL,
    
    -- Date range
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    
    -- Results
    final_capital DECIMAL(15, 2),
    total_return_pct DECIMAL(8, 4),
    total_trades INTEGER,
    win_rate DECIMAL(5, 4),
    sharpe_ratio DECIMAL(8, 4),
    max_drawdown_pct DECIMAL(8, 4),
    
    -- Status
    status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'running', 'completed', 'failed'
    progress_pct DECIMAL(5, 2) DEFAULT 0,
    error_message TEXT,
    
    -- Results storage
    equity_curve JSONB, -- Array of {date, equity} points
    trade_log JSONB, -- Array of all trades
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT NOW(),
    started_at TIMESTAMP,
    completed_at TIMESTAMP
);

CREATE INDEX idx_backtests_user ON backtests(user_id, created_at DESC);
CREATE INDEX idx_backtests_status ON backtests(status);

-- ============================================================================
-- 11. REVENUE & BILLING SCHEMA
-- ============================================================================

CREATE TABLE transactions (
    transaction_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    
    -- Transaction details
    transaction_type VARCHAR(50) NOT NULL, -- 'subscription', 'performance_fee', 'refund', 'payout'
    amount DECIMAL(15, 2) NOT NULL,
    currency VARCHAR(10) DEFAULT 'USD',
    
    -- Related entities
    agent_id UUID REFERENCES user_agents(agent_id),
    subscription_tier VARCHAR(20),
    
    -- Payment info
    stripe_transaction_id VARCHAR(255),
    payment_method VARCHAR(50),
    
    -- Status
    status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'completed', 'failed', 'refunded'
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT NOW(),
    processed_at TIMESTAMP
);

CREATE INDEX idx_transactions_user ON transactions(user_id, created_at DESC);
CREATE INDEX idx_transactions_type ON transactions(transaction_type);
CREATE INDEX idx_transactions_status ON transactions(status);

-- Performance fees calculation
CREATE TABLE performance_fees (
    fee_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agent_id UUID NOT NULL REFERENCES user_agents(agent_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    
    -- Period
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    
    -- Calculation
    total_profit DECIMAL(15, 2) NOT NULL,
    fee_percentage DECIMAL(5, 2) NOT NULL,
    fee_amount DECIMAL(15, 2) NOT NULL,
    
    -- Payment
    transaction_id UUID REFERENCES transactions(transaction_id),
    paid_at TIMESTAMP,
    
    -- Status
    status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'paid', 'waived'
    
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_perf_fees_agent ON performance_fees(agent_id, period_end DESC);
CREATE INDEX idx_perf_fees_status ON performance_fees(status);

-- ============================================================================
-- 12. NOTIFICATIONS & ALERTS
-- ============================================================================

CREATE TABLE notifications (
    notification_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    
    -- Notification details
    type VARCHAR(50) NOT NULL, -- 'trade_executed', 'arbitrage_opportunity', 'risk_limit_hit', 'agent_error'
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    
    -- Metadata
    related_agent_id UUID REFERENCES user_agents(agent_id),
    related_trade_id UUID REFERENCES trades(trade_id),
    data JSONB, -- Additional context
    
    -- Delivery
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP,
    
    -- Channels
    sent_email BOOLEAN DEFAULT FALSE,
    sent_push BOOLEAN DEFAULT FALSE,
    sent_sms BOOLEAN DEFAULT FALSE,
    
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_notifications_user_unread ON notifications(user_id, is_read, created_at DESC);
CREATE INDEX idx_notifications_type ON notifications(type);

-- ============================================================================
-- 13. SYSTEM LOGS & AUDIT
-- ============================================================================

CREATE TABLE audit_logs (
    log_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Actor
    user_id UUID REFERENCES users(user_id),
    agent_id UUID REFERENCES user_agents(agent_id),
    
    -- Action
    action VARCHAR(100) NOT NULL, -- 'agent.deploy', 'trade.execute', 'user.login', etc.
    resource_type VARCHAR(50),
    resource_id VARCHAR(255),
    
    -- Details
    details JSONB,
    
    -- Request info
    ip_address INET,
    user_agent TEXT,
    
    -- Result
    success BOOLEAN DEFAULT TRUE,
    error_message TEXT,
    
    timestamp TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_user ON audit_logs(user_id, timestamp DESC);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_timestamp ON audit_logs(timestamp DESC);

-- ============================================================================
-- 14. VIEWS FOR COMMON QUERIES
-- ============================================================================

-- Active agents with latest performance
CREATE VIEW active_agents_performance AS
SELECT 
    ua.agent_id,
    ua.user_id,
    u.username,
    ua.agent_type_id,
    at.agent_name,
    ua.deployment_status,
    ua.current_capital,
    ua.total_pnl,
    ua.total_pnl_pct,
    ua.win_rate,
    ua.sharpe_ratio,
    ua.total_trades,
    ua.deployed_at,
    EXTRACT(EPOCH FROM (NOW() - ua.deployed_at)) / 3600 AS uptime_hours
FROM user_agents ua
JOIN users u ON ua.user_id = u.user_id
JOIN agent_types at ON ua.agent_type_id = at.agent_type_id
WHERE ua.deployment_status = 'running';

-- User portfolio summary
CREATE VIEW user_portfolio_summary AS
SELECT 
    u.user_id,
    u.username,
    u.subscription_tier,
    COUNT(DISTINCT ua.agent_id) AS active_agents,
    SUM(ua.current_capital) AS total_capital,
    SUM(ua.total_pnl) AS total_pnl,
    AVG(ua.win_rate) AS avg_win_rate,
    COUNT(t.trade_id) AS total_trades,
    SUM(CASE WHEN t.pnl > 0 THEN 1 ELSE 0 END) AS winning_trades
FROM users u
LEFT JOIN user_agents ua ON u.user_id = ua.user_id AND ua.deployment_status = 'running'
LEFT JOIN trades t ON ua.agent_id = t.agent_id
GROUP BY u.user_id, u.username, u.subscription_tier;

-- Recent arbitrage opportunities
CREATE VIEW recent_arbitrage_opportunities AS
SELECT 
    ao.opportunity_id,
    me.canonical_question,
    ao.buy_platform,
    ao.sell_platform,
    ao.buy_price,
    ao.sell_price,
    ao.net_profit_pct,
    ao.available_liquidity,
    ao.status,
    ao.discovered_at,
    EXTRACT(EPOCH FROM (NOW() - ao.discovered_at)) / 60 AS minutes_ago
FROM arbitrage_opportunities ao
JOIN matched_events me ON ao.matched_event_id = me.matched_event_id
WHERE ao.status = 'active'
ORDER BY ao.net_profit_pct DESC;

-- ============================================================================
-- 15. FUNCTIONS & TRIGGERS
-- ============================================================================

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to all tables with updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_user_agents_updated_at BEFORE UPDATE ON user_agents
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_markets_updated_at BEFORE UPDATE ON markets
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Calculate trade P&L on update
CREATE OR REPLACE FUNCTION calculate_trade_pnl()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'filled' AND NEW.closed_at IS NOT NULL THEN
        -- Calculate P&L based on final price vs entry price
        -- This is simplified - actual calculation depends on resolution
        NEW.pnl = (NEW.shares * (1.0 - NEW.avg_price)) - NEW.total_fee;
        NEW.pnl_pct = (NEW.pnl / NEW.notional_value) * 100;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER calculate_trade_pnl_trigger BEFORE UPDATE ON trades
    FOR EACH ROW EXECUTE FUNCTION calculate_trade_pnl();

-- Update agent stats when trade completes
CREATE OR REPLACE FUNCTION update_agent_stats_on_trade()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'filled' AND NEW.pnl IS NOT NULL THEN
        UPDATE user_agents
        SET 
            total_trades = total_trades + 1,
            winning_trades = winning_trades + CASE WHEN NEW.pnl > 0 THEN 1 ELSE 0 END,
            win_rate = (winning_trades::DECIMAL + CASE WHEN NEW.pnl > 0 THEN 1 ELSE 0 END) / 
                       (total_trades::DECIMAL + 1),
            total_pnl = total_pnl + NEW.pnl,
            current_capital = current_capital + NEW.pnl,
            total_pnl_pct = ((current_capital + NEW.pnl - initial_capital) / initial_capital) * 100
        WHERE agent_id = NEW.agent_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_agent_stats_trigger AFTER UPDATE ON trades
    FOR EACH ROW EXECUTE FUNCTION update_agent_stats_on_trade();

-- ============================================================================
-- 16. SAMPLE DATA FOR TESTING
-- ============================================================================

-- Sample user
INSERT INTO users (email, username, password_hash, subscription_tier, max_active_agents)
VALUES ('demo@predictai.io', 'demo_user', '$2b$12$sample_hash', 'pro', 3);

-- Sample agent types already inserted above

-- ============================================================================
-- 17. PERFORMANCE OPTIMIZATION
-- ============================================================================

-- Partition large tables by time
-- CREATE TABLE trades_2026_01 PARTITION OF trades
--     FOR VALUES FROM ('2026-01-01') TO ('2026-02-01');

-- Materialized view for leaderboard (refreshed hourly)
CREATE MATERIALIZED VIEW agent_leaderboard AS
SELECT 
    at.agent_type_id,
    at.agent_name,
    COUNT(ua.agent_id) AS total_deployments,
    AVG(ua.total_pnl_pct) AS avg_return_pct,
    AVG(ua.win_rate) AS avg_win_rate,
    AVG(ua.sharpe_ratio) AS avg_sharpe_ratio,
    SUM(ua.total_trades) AS total_trades_all_agents
FROM agent_types at
LEFT JOIN user_agents ua ON at.agent_type_id = ua.agent_type_id 
    AND ua.deployment_status = 'running'
GROUP BY at.agent_type_id, at.agent_name
ORDER BY avg_return_pct DESC;

CREATE UNIQUE INDEX idx_agent_leaderboard ON agent_leaderboard(agent_type_id);

-- Refresh function (call from cron job)
CREATE OR REPLACE FUNCTION refresh_agent_leaderboard()
RETURNS VOID AS $$
BEGIN
    REFRESH MATERIALIZED VIEW CONCURRENTLY agent_leaderboard;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 18. BACKUP & MAINTENANCE
-- ============================================================================

-- Automated backup script (run daily)
-- pg_dump -U postgres -d predictai_hub -F c -f /backups/predictai_$(date +%Y%m%d).backup

-- Clean old data (run weekly)
CREATE OR REPLACE FUNCTION cleanup_old_data()
RETURNS VOID AS $$
BEGIN
    -- Delete market prices older than 2 years
    DELETE FROM market_prices WHERE timestamp < NOW() - INTERVAL '2 years';
    
    -- Delete audit logs older than 1 year
    DELETE FROM audit_logs WHERE timestamp < NOW() - INTERVAL '1 year';
    
    -- Delete read notifications older than 90 days
    DELETE FROM notifications WHERE is_read = TRUE AND created_at < NOW() - INTERVAL '90 days';
    
    -- Vacuum tables
    VACUUM ANALYZE;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- END OF SCHEMA
-- ============================================================================

-- Grant permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO predictai_app;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO predictai_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO predictai_app;
