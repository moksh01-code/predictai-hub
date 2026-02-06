'use client';

import { useState } from 'react';
import Navbar from '@/components/Navbar';
import AgentCard from '@/components/AgentCard';

const agents = [
  {
    id: 'arbitrage_max',
    name: 'ArbitrageMax Pro',
    icon: '\u26A1',
    category: 'Arbitrage',
    description:
      'Multi-platform arbitrage specialist. Scans Polymarket, Kalshi, Manifold, and PredictIt for price discrepancies. Executes trades in milliseconds.',
    return30d: '+18.7%',
    winRate: '94%',
    sharpe: '2.8',
    features: [
      'Scans 4 platforms every 5 seconds',
      'Sub-500ms execution speed',
      'Auto-hedging across platforms',
      'Gas optimization for profit max',
      'Kelly Criterion position sizing',
    ],
    performanceFee: '10%',
  },
  {
    id: 'sports_edge',
    name: 'SportsEdge AI',
    icon: '\uD83C\uDFC0',
    category: 'Sports',
    description:
      'Sports betting specialist with sportsbook integration. Covers NBA, NFL, Soccer with statistical models and ML predictions.',
    return30d: '+24.3%',
    winRate: '71%',
    sharpe: '3.1',
    features: [
      'NBA, NFL, Soccer coverage',
      'Real-time injury monitoring',
      'Odds comparison with sportsbooks',
      'Statistical models + ML',
      'Live in-game adjustments',
    ],
    performanceFee: '15%',
  },
  {
    id: 'crypto_pulse',
    name: 'CryptoPulse Agent',
    icon: '\u20BF',
    category: 'Crypto',
    description:
      'Cryptocurrency price prediction specialist. Correlates prediction markets with futures, spot markets, and funding rates.',
    return30d: '+31.2%',
    winRate: '68%',
    sharpe: '2.4',
    features: [
      'BTC, ETH, SOL predictions',
      'Futures market correlation',
      'Funding rate analysis',
      'Technical indicators suite',
      'Volatility-based sizing',
    ],
    performanceFee: '15%',
  },
  {
    id: 'politics_pro',
    name: 'PoliticsPro Agent',
    icon: '\uD83D\uDDF3\uFE0F',
    category: 'Politics',
    description:
      'Election and political event specialist. Aggregates polls, betting odds, expert forecasts for state-by-state analysis.',
    return30d: '+16.8%',
    winRate: '78%',
    sharpe: '2.9',
    features: [
      'US elections specialist',
      'Poll aggregation engine',
      'State-by-state modeling',
      'Betting market correlation',
      'Expert forecast integration',
    ],
    performanceFee: '12%',
  },
  {
    id: 'whale_tracker',
    name: 'Whale Tracker',
    icon: '\uD83D\uDC0B',
    category: 'Arbitrage',
    description:
      'Copy-trades top performers. Identifies and follows large positions by successful traders with proven track records.',
    return30d: '+22.1%',
    winRate: '73%',
    sharpe: '2.6',
    features: [
      'Tracks top 100 wallets',
      'Position size matching',
      'Configurable delay (instant-24h)',
      'Risk-adjusted copying',
      'Performance attribution',
    ],
    performanceFee: '20%',
  },
  {
    id: 'news_sentiment',
    name: 'NewsPulse AI',
    icon: '\uD83D\uDCF0',
    category: 'Arbitrage',
    description:
      'News and sentiment analysis agent. Monitors Twitter, Reddit, news feeds for market-moving events before prices adjust.',
    return30d: '+19.4%',
    winRate: '66%',
    sharpe: '2.2',
    features: [
      'Real-time news monitoring',
      'NLP sentiment analysis',
      'Twitter/Reddit integration',
      'Breaking news alerts',
      'Pre-market positioning',
    ],
    performanceFee: '12%',
  },
];

export default function AgentStore() {
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = agents.filter((a) => {
    const matchCat = category === 'all' || a.category.toLowerCase() === category;
    const matchSearch =
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.description.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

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

        {/* Stats */}
        <div className="grid grid-cols-6 gap-4 mb-10">
          {[
            { n: '10', l: 'Active Agents' },
            { n: '2,847', l: 'Total Deployments' },
            { n: '$12.4M', l: 'Volume Traded' },
            { n: '68%', l: 'Avg Win Rate' },
            { n: '2.9', l: 'Avg Sharpe Ratio' },
            { n: '+24%', l: 'Avg 30D Return' },
          ].map((s) => (
            <div key={s.l} className="bg-dark-card p-5 rounded-lg text-center">
              <div className="text-2xl font-black text-primary font-mono">{s.n}</div>
              <div className="text-[11px] text-text-dim mt-1">{s.l}</div>
            </div>
          ))}
        </div>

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
              <option value="arbitrage">Arbitrage</option>
              <option value="sports">Sports</option>
              <option value="politics">Politics</option>
              <option value="crypto">Crypto</option>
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
          {filtered.map((agent) => (
            <AgentCard
              key={agent.id}
              name={agent.name}
              icon={agent.icon}
              category={agent.category}
              description={agent.description}
              return30d={agent.return30d}
              winRate={agent.winRate}
              sharpe={agent.sharpe}
              features={agent.features}
              performanceFee={agent.performanceFee}
              onDeploy={() => alert(`Deploy ${agent.name} - TODO: implement`)}
            />
          ))}
        </div>
      </div>
    </main>
  );
}
