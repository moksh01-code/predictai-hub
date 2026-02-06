'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { Agent } from '@/lib/types';

// Demo data for initial render
const demoAgents: Agent[] = [
  {
    agent_id: 'demo-1',
    agent_type: 'arbitrage_max',
    agent_name: 'ArbitrageMax Pro',
    status: 'running',
    health_status: 'healthy',
    current_capital: 5842.3,
    total_pnl: 842.3,
    total_pnl_pct: 16.85,
    win_rate: 0.94,
    sharpe_ratio: 2.8,
    total_trades: 156,
  },
  {
    agent_id: 'demo-2',
    agent_type: 'sports_edge',
    agent_name: 'SportsEdge AI',
    status: 'running',
    health_status: 'healthy',
    current_capital: 6215.0,
    total_pnl: 1215.0,
    total_pnl_pct: 24.3,
    win_rate: 0.71,
    sharpe_ratio: 3.1,
    total_trades: 89,
  },
];

export default function Dashboard() {
  const [agents, setAgents] = useState<Agent[]>(demoAgents);

  const totalCapital = agents.reduce((s, a) => s + a.current_capital, 0);
  const totalPnl = agents.reduce((s, a) => s + a.total_pnl, 0);
  const activeCount = agents.filter((a) => a.status === 'running').length;

  return (
    <main className="max-w-[1400px] mx-auto px-10 py-8">
      <header className="flex justify-between items-center mb-12 pb-8 border-b border-dark-lighter">
        <Link href="/" className="text-3xl font-black font-mono logo-gradient">
          PredictAI
        </Link>
        <div className="flex gap-5 items-center">
          <div className="bg-dark-card px-6 py-3 rounded-lg border border-dark-lighter font-mono">
            <div className="text-[11px] text-text-dim uppercase tracking-wider">
              Portfolio Value
            </div>
            <div className="text-xl font-bold text-success">
              ${totalCapital.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
          </div>
          <Link href="/agents" className="cta-button">
            Deploy Agent
          </Link>
        </div>
      </header>

      <h1 className="text-5xl font-black mb-4 tracking-[-2px]">Dashboard</h1>
      <p className="text-xl text-text-dim mb-12">
        Monitor your active agents and trading performance
      </p>

      {/* Summary cards */}
      <div className="grid grid-cols-4 gap-6 mb-12">
        <div className="bg-dark-card p-8 rounded-2xl border border-dark-lighter">
          <div className="text-sm text-text-dim uppercase tracking-wider mb-2">
            Total Capital
          </div>
          <div className="text-3xl font-black font-mono text-primary">
            ${totalCapital.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
        </div>
        <div className="bg-dark-card p-8 rounded-2xl border border-dark-lighter">
          <div className="text-sm text-text-dim uppercase tracking-wider mb-2">
            Total P&L
          </div>
          <div className={`text-3xl font-black font-mono ${totalPnl >= 0 ? 'text-success' : 'text-danger'}`}>
            {totalPnl >= 0 ? '+' : ''}${totalPnl.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
        </div>
        <div className="bg-dark-card p-8 rounded-2xl border border-dark-lighter">
          <div className="text-sm text-text-dim uppercase tracking-wider mb-2">
            Active Agents
          </div>
          <div className="text-3xl font-black font-mono text-primary">{activeCount}</div>
        </div>
        <div className="bg-dark-card p-8 rounded-2xl border border-dark-lighter">
          <div className="text-sm text-text-dim uppercase tracking-wider mb-2">
            Total Trades
          </div>
          <div className="text-3xl font-black font-mono text-primary">
            {agents.reduce((s, a) => s + a.total_trades, 0)}
          </div>
        </div>
      </div>

      {/* Agent list */}
      <h2 className="text-3xl font-black mb-6">Your Agents</h2>
      <div className="space-y-6">
        {agents.map((agent) => (
          <div
            key={agent.agent_id}
            className="bg-dark-card rounded-2xl border border-dark-lighter p-8 flex justify-between items-center hover:border-primary transition-all"
          >
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2 px-4 py-2 bg-success/10 border border-success rounded-full text-xs font-bold text-success">
                <span className="status-dot" />
                {agent.status.toUpperCase()}
              </div>
              <div>
                <h3 className="text-xl font-black">{agent.agent_name}</h3>
                <p className="text-text-dim text-sm">{agent.agent_type}</p>
              </div>
            </div>
            <div className="flex gap-10">
              <div className="text-center">
                <div className="text-xl font-black font-mono text-success">
                  ${agent.current_capital.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </div>
                <div className="text-xs text-text-dim uppercase">Capital</div>
              </div>
              <div className="text-center">
                <div className={`text-xl font-black font-mono ${agent.total_pnl >= 0 ? 'text-success' : 'text-danger'}`}>
                  {agent.total_pnl >= 0 ? '+' : ''}${agent.total_pnl.toFixed(2)}
                </div>
                <div className="text-xs text-text-dim uppercase">P&L</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-black font-mono text-success">
                  {(agent.win_rate * 100).toFixed(0)}%
                </div>
                <div className="text-xs text-text-dim uppercase">Win Rate</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-black font-mono text-primary">
                  {agent.sharpe_ratio}
                </div>
                <div className="text-xs text-text-dim uppercase">Sharpe</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-black font-mono text-primary">
                  {agent.total_trades}
                </div>
                <div className="text-xs text-text-dim uppercase">Trades</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
