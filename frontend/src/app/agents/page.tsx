'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import AgentCard from '@/components/AgentCard';
import { AgentCardSkeleton } from '@/components/LoadingSkeleton';
import { useAuth } from '@/contexts/AuthContext';
import * as api from '@/lib/api';
import type { AgentType } from '@/lib/types';

const CATEGORY_ICONS: Record<string, string> = {
  arbitrage: '\u26A1',
  sports: '\uD83C\uDFC0',
  crypto: '\u20BF',
  politics: '\uD83D\uDDF3\uFE0F',
  default: '\uD83E\uDD16',
};

export default function AgentStore() {
  const router = useRouter();
  const { user } = useAuth();
  const [agentTypes, setAgentTypes] = useState<AgentType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');

  // Deploy modal state
  const [deployTarget, setDeployTarget] = useState<AgentType | null>(null);
  const [capital, setCapital] = useState('1000');
  const [riskLevel, setRiskLevel] = useState('moderate');
  const [deploying, setDeploying] = useState(false);
  const [deployError, setDeployError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const types = await api.getAgentTypes();
        setAgentTypes(types);
      } catch (err) {
        setError(api.getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filtered = agentTypes.filter((a) => {
    const matchCat = category === 'all' || (a.category || '').toLowerCase() === category;
    const matchSearch =
      a.agent_name.toLowerCase().includes(search.toLowerCase()) ||
      (a.description || '').toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const categories = Array.from(new Set(agentTypes.map((a) => (a.category || '').toLowerCase()).filter(Boolean)));

  const handleDeploy = async () => {
    if (!user) {
      router.push('/login');
      return;
    }
    if (!deployTarget) return;

    const capitalNum = parseFloat(capital);
    if (isNaN(capitalNum) || capitalNum <= 0) {
      setDeployError('Please enter a valid capital amount');
      return;
    }

    setDeploying(true);
    setDeployError('');
    try {
      await api.deployAgent({
        agent_type: deployTarget.agent_type_id,
        config: {
          capital_allocation: capitalNum,
          risk_level: riskLevel,
        },
      });
      router.push('/dashboard');
    } catch (err) {
      setDeployError(api.getErrorMessage(err));
    } finally {
      setDeploying(false);
    }
  };

  const openDeployModal = (agentType: AgentType) => {
    if (!user) {
      router.push('/login');
      return;
    }
    setDeployTarget(agentType);
    setCapital('1000');
    setRiskLevel('moderate');
    setDeployError('');
  };

  return (
    <main>
      <div className="max-w-[1600px] mx-auto px-10">
        <Navbar />

        <div className="mb-16">
          <h1 className="text-6xl font-black mb-4 tracking-[-2px]">Agent Store</h1>
          <p className="text-xl text-text-dim">
            Deploy world-class AI trading agents. Each agent is battle-tested with
            real historical data.
          </p>
        </div>

        {error && (
          <div className="bg-danger/10 border border-danger rounded-lg p-4 mb-8 text-danger text-sm">
            {error}
          </div>
        )}

        {/* Filters */}
        <div className="flex gap-4 mb-10 p-5 bg-dark-card rounded-xl border border-dark-lighter">
          <div className="flex-1">
            <label className="block text-xs text-text-dim uppercase tracking-wider mb-2">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full p-3 bg-dark border border-dark-lighter rounded-lg text-text-main text-sm focus:outline-none focus:border-primary"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-xs text-text-dim uppercase tracking-wider mb-2">
              Search
            </label>
            <input
              type="text"
              placeholder="Search agents..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full p-3 bg-dark border border-dark-lighter rounded-lg text-text-main text-sm focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        {/* Agent Grid */}
        <div className="grid grid-cols-[repeat(auto-fill,minmax(450px,1fr))] gap-8 mb-16">
          {loading ? (
            [...Array(6)].map((_, i) => <AgentCardSkeleton key={i} />)
          ) : filtered.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <p className="text-xl text-text-dim">No agents found</p>
            </div>
          ) : (
            filtered.map((agent) => (
              <AgentCard
                key={agent.agent_type_id}
                name={agent.agent_name}
                icon={CATEGORY_ICONS[(agent.category || '').toLowerCase()] || CATEGORY_ICONS.default}
                category={agent.category || 'General'}
                description={agent.description || ''}
                return30d={agent.avg_30d_return_pct != null ? `+${agent.avg_30d_return_pct.toFixed(1)}%` : 'N/A'}
                winRate={agent.avg_win_rate != null ? `${(agent.avg_win_rate * 100).toFixed(0)}%` : 'N/A'}
                sharpe={agent.avg_sharpe_ratio != null ? agent.avg_sharpe_ratio.toFixed(1) : 'N/A'}
                performanceFee={agent.performance_fee_pct != null ? `${agent.performance_fee_pct}%` : '10%'}
                onDeploy={() => openDeployModal(agent)}
              />
            ))
          )}
        </div>
      </div>

      {/* Deploy Modal */}
      {deployTarget && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-dark-card rounded-2xl border border-dark-lighter w-full max-w-lg p-10">
            <h2 className="text-2xl font-black mb-2">Deploy {deployTarget.agent_name}</h2>
            <p className="text-text-dim text-sm mb-8">
              Configure your agent before deployment
            </p>

            {deployError && (
              <div className="bg-danger/10 border border-danger rounded-lg p-4 mb-6 text-danger text-sm">
                {deployError}
              </div>
            )}

            <div className="space-y-5">
              <div>
                <label className="block text-xs text-text-dim uppercase tracking-wider mb-2">
                  Capital Allocation ($)
                </label>
                <input
                  type="number"
                  min="100"
                  step="100"
                  value={capital}
                  onChange={(e) => setCapital(e.target.value)}
                  className="w-full p-3 bg-dark border border-dark-lighter rounded-lg text-text-main text-sm focus:outline-none focus:border-primary"
                  placeholder="1000"
                />
              </div>
              <div>
                <label className="block text-xs text-text-dim uppercase tracking-wider mb-2">
                  Risk Level
                </label>
                <select
                  value={riskLevel}
                  onChange={(e) => setRiskLevel(e.target.value)}
                  className="w-full p-3 bg-dark border border-dark-lighter rounded-lg text-text-main text-sm focus:outline-none focus:border-primary"
                >
                  <option value="conservative">Conservative</option>
                  <option value="moderate">Moderate</option>
                  <option value="aggressive">Aggressive</option>
                </select>
              </div>
            </div>

            <div className="flex gap-4 mt-8">
              <button
                onClick={() => setDeployTarget(null)}
                className="flex-1 px-6 py-3 bg-dark border border-dark-lighter rounded-lg text-text-dim text-sm font-bold hover:border-text-dim transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleDeploy}
                disabled={deploying}
                className="flex-1 cta-button cursor-pointer border-none disabled:opacity-50"
              >
                {deploying ? 'Deploying...' : 'Deploy Agent'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
