'use client';

interface AgentCardProps {
  name: string;
  icon: string;
  category: string;
  description: string;
  return30d: string;
  winRate: string;
  sharpe: string;
  features?: string[];
  performanceFee: string;
  onDeploy: () => void;
}

export default function AgentCard({
  name,
  icon,
  category,
  description,
  return30d,
  winRate,
  sharpe,
  features,
  performanceFee,
  onDeploy,
}: AgentCardProps) {
  return (
    <div className="bg-dark-card rounded-2xl border-2 border-dark-lighter hover:border-primary transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_60px_rgba(0,240,255,0.2)] overflow-hidden relative">
      {/* Status badge */}
      <div className="absolute top-5 right-5 flex items-center gap-2 px-4 py-2 bg-success/10 border border-success rounded-full text-xs font-bold text-success z-10">
        <span className="status-dot" />
        LIVE &amp; TRADING
      </div>

      {/* Header */}
      <div className="p-10 bg-gradient-to-br from-dark-lighter to-dark border-b border-dark-lighter">
        <div className="w-14 h-14 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center text-2xl mb-5">
          {icon}
        </div>
        <span className="inline-block px-3 py-1 bg-primary/10 border border-primary rounded text-[11px] font-bold text-primary uppercase tracking-wider mb-4">
          {category}
        </span>
        <h3 className="text-2xl font-black mb-2">{name}</h3>
        <p className="text-text-dim text-sm leading-relaxed">{description}</p>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-3 gap-4 p-7 bg-dark">
        <div className="text-center p-4 bg-dark-card rounded-lg">
          <div className="text-xl font-black text-success font-mono">{return30d}</div>
          <div className="text-[11px] text-text-dim uppercase tracking-wider">30D Return</div>
        </div>
        <div className="text-center p-4 bg-dark-card rounded-lg">
          <div className="text-xl font-black text-success font-mono">{winRate}</div>
          <div className="text-[11px] text-text-dim uppercase tracking-wider">Win Rate</div>
        </div>
        <div className="text-center p-4 bg-dark-card rounded-lg">
          <div className="text-xl font-black text-success font-mono">{sharpe}</div>
          <div className="text-[11px] text-text-dim uppercase tracking-wider">Sharpe</div>
        </div>
      </div>

      {/* Features */}
      {features && features.length > 0 && (
        <div className="p-7 border-t border-dark-lighter">
          <div className="text-sm font-bold text-text-dim uppercase tracking-wider mb-4">
            Key Features
          </div>
          <ul className="list-none mb-6">
            {features.map((f) => (
              <li key={f} className="py-2 text-text-dim text-sm flex items-center gap-2">
                <span className="text-success font-black">&#10003;</span>
                {f}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Pricing / CTA */}
      <div className="flex justify-between items-center px-7 py-5 bg-dark-lighter border-t border-primary">
        <div>
          <div className="text-2xl font-black font-mono">
            FREE
            <span className="text-base font-normal"> + {performanceFee} fee</span>
          </div>
          <div className="text-sm text-text-dim">Only pay when you profit</div>
        </div>
        <button onClick={onDeploy} className="cta-button cursor-pointer border-none">
          Deploy Agent
        </button>
      </div>
    </div>
  );
}
