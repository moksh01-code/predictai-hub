'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type { Agent, Trade } from '@/lib/types';
import { useAuth } from '@/contexts/AuthContext';
import * as api from '@/lib/api';
import { CardSkeleton, AgentRowSkeleton } from '@/components/LoadingSkeleton';

export default function Dashboard() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stoppingAgent, setStoppingAgent] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const [agentsData, tradesData] = await Promise.all([
        api.getMyAgents(),
        api.getTrades({ limit: 20 }),
      ]);
      setAgents(agentsData);
      setTrades(tradesData.trades);
    } catch (err) {
      setError(api.getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/login');
      return;
    }
    fetchData();
  }, [user, authLoading, router, fetchData]);

  const handleStopAgent = async (agentId: string) => {
    setStoppingAgent(agentId);
    try {
      await api.stopAgent(agentId);
      await fetchData();
    } catch (err) {
      setError(api.getErrorMessage(err));
    } finally {
      setStoppingAgent(null);
    }
  };

  if (authLoading || (!user && !error)) {
    return (
      <main className="max-w-[1400px] mx-auto px-10 py-8">
        <div className="grid grid-cols-4 gap-6 mb-12 mt-32">
          {[...Array(4)].map((_, i) => <CardSkeleton key={i} />)}
        </div>
        <div className="space-y-6">
          {[...Array(2)].map((_, i) => <AgentRowSkeleton key={i} />)}
        </div>
      </main>
    );
  }

  const totalCapital = agents.reduce((s, a) => s + a.current_capital, 0);
  const totalPnl = agents.reduce((s, a) => s + a.total_pnl, 0);
  const activeCount = agents.filter((a) => a.status === 'running').length;
  const totalTrades = agents.reduce((s, a) => s + a.total_trades, 0);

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

      {error && (
        <div className="bg-danger/10 border border-danger rounded-lg p-4 mb-8 text-danger text-sm">
          {error}
        </div>
      )}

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
            Total P&amp;L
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
          <div className="text-3xl font-black font-mono text-primary">{totalTrades}</div>
        </div>
      </div>

      {/* Agent list */}
      <h2 className="text-3xl font-black mb-6">Your Agents</h2>
      {loading ? (
        <div className="space-y-6">
          {[...Array(2)].map((_, i) => <AgentRowSkeleton key={i} />)}
        </div>
      ) : agents.length === 0 ? (
        <div className="bg-dark-card rounded-2xl border border-dark-lighter p-12 text-center">
          <p className="text-xl text-text-dim mb-4">No agents deployed yet</p>
          <Link href="/agents" className="cta-button inline-block">
            Browse Agent Store
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {agents.map((agent) => (
            <div
              key={agent.agent_id}
              className="bg-dark-card rounded-2xl border border-dark-lighter p-8 flex justify-between items-center hover:border-primary transition-all"
            >
              <div className="flex items-center gap-6">
                <div className={`flex items-center gap-2 px-4 py-2 border rounded-full text-xs font-bold ${
                  agent.status === 'running'
                    ? 'bg-success/10 border-success text-success'
                    : 'bg-text-dim/10 border-text-dim text-text-dim'
                }`}>
                  {agent.status === 'running' && <span className="status-dot" />}
                  {agent.status.toUpperCase()}
                </div>
                <div>
                  <h3 className="text-xl font-black">{agent.agent_name}</h3>
                  <p className="text-text-dim text-sm">{agent.agent_type}</p>
                </div>
              </div>
              <div className="flex gap-10 items-center">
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
                  <div className="text-xs text-text-dim uppercase">P&amp;L</div>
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
                {agent.status === 'running' && (
                  <button
                    onClick={() => handleStopAgent(agent.agent_id)}
                    disabled={stoppingAgent === agent.agent_id}
                    className="px-4 py-2 bg-danger/10 border border-danger rounded-lg text-danger text-sm font-bold hover:bg-danger/20 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {stoppingAgent === agent.agent_id ? 'Stopping...' : 'Stop'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Trades table */}
      {trades.length > 0 && (
        <>
          <h2 className="text-3xl font-black mb-6 mt-16">Recent Trades</h2>
          <div className="bg-dark-card rounded-2xl border border-dark-lighter overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-dark-lighter text-text-dim uppercase text-xs tracking-wider">
                  <th className="text-left p-4">Date</th>
                  <th className="text-left p-4">Platform</th>
                  <th className="text-left p-4">Side</th>
                  <th className="text-right p-4">Shares</th>
                  <th className="text-right p-4">Price</th>
                  <th className="text-right p-4">Value</th>
                  <th className="text-right p-4">P&amp;L</th>
                  <th className="text-left p-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {trades.map((trade) => (
                  <tr key={trade.trade_id} className="border-b border-dark-lighter/50 hover:bg-dark-lighter/20">
                    <td className="p-4 font-mono text-text-dim">
                      {new Date(trade.created_at).toLocaleDateString()}
                    </td>
                    <td className="p-4">{trade.platform}</td>
                    <td className={`p-4 font-bold ${trade.side === 'buy' ? 'text-success' : 'text-danger'}`}>
                      {trade.side.toUpperCase()}
                    </td>
                    <td className="p-4 text-right font-mono">{trade.shares.toFixed(2)}</td>
                    <td className="p-4 text-right font-mono">${trade.avg_price.toFixed(4)}</td>
                    <td className="p-4 text-right font-mono">${trade.notional_value.toFixed(2)}</td>
                    <td className={`p-4 text-right font-mono font-bold ${
                      trade.pnl === null ? 'text-text-dim' : trade.pnl >= 0 ? 'text-success' : 'text-danger'
                    }`}>
                      {trade.pnl !== null ? `${trade.pnl >= 0 ? '+' : ''}$${trade.pnl.toFixed(2)}` : '-'}
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${
                        trade.status === 'filled' ? 'bg-success/10 text-success' :
                        trade.status === 'pending' ? 'bg-warning/10 text-warning' :
                        'bg-text-dim/10 text-text-dim'
                      }`}>
                        {trade.status.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </main>
  );
}
