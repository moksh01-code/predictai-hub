export interface Agent {
  agent_id: string;
  agent_type: string;
  agent_name: string;
  status: string;
  health_status: string;
  current_capital: number;
  total_pnl: number;
  total_pnl_pct: number;
  win_rate: number;
  sharpe_ratio: number;
  total_trades: number;
}

export interface AgentType {
  agent_type_id: string;
  agent_name: string;
  description: string;
  category: string;
  base_monthly_price: number;
  performance_fee_pct: number;
  total_deployments: number;
  avg_30d_return_pct: number;
  avg_win_rate: number;
  avg_sharpe_ratio: number;
}

export interface ArbitrageOpportunity {
  event_id: string;
  event_name: string;
  buy_platform: string;
  sell_platform: string;
  buy_price: number;
  sell_price: number;
  profit_pct: number;
  expiry_date: string | null;
  liquidity: number | null;
  confidence_score: number | null;
}

export interface Trade {
  trade_id: string;
  agent_id: string;
  market_id: string;
  platform: string;
  side: string;
  trade_type: string;
  shares: number;
  avg_price: number;
  notional_value: number;
  total_fee: number;
  status: string;
  pnl: number | null;
  pnl_pct: number | null;
  created_at: string;
}

export interface User {
  user_id: string;
  email: string;
  username: string;
  full_name: string | null;
  subscription_tier: string;
  max_active_agents: number;
}
