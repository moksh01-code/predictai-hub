import Link from 'next/link';
import Navbar from '@/components/Navbar';

const stats = [
  { number: '$12M+', label: 'Total Volume Traded' },
  { number: '10', label: 'Active AI Agents' },
  { number: '2,847', label: 'Active Users' },
  { number: '67%', label: 'Avg. Win Rate' },
];

const features = [
  {
    icon: '\u26A1',
    title: 'Multi-Platform Arbitrage',
    desc: 'Scan Polymarket, Kalshi, PredictIt, and Manifold simultaneously. Execute trades in milliseconds when opportunities arise.',
  },
  {
    icon: '\uD83C\uDFAF',
    title: 'Specialized Agents',
    desc: 'Sports, Politics, Crypto, Economics \u2014 each agent masters its domain with custom ML models and data sources.',
  },
  {
    icon: '\uD83D\uDEE1\uFE0F',
    title: 'Risk Management',
    desc: 'Position limits, stop-losses, diversification rules, and daily drawdown protection built into every agent.',
  },
  {
    icon: '\uD83D\uDCCA',
    title: 'Real-Time Analytics',
    desc: 'Live P&L tracking, win rate analysis, Sharpe ratios, and comprehensive performance attribution.',
  },
  {
    icon: '\uD83D\uDD04',
    title: 'Backtesting Engine',
    desc: 'Test strategies against 2+ years of historical data. See exactly how agents would have performed.',
  },
  {
    icon: '\uD83D\uDD10',
    title: 'Bank-Grade Security',
    desc: 'API keys encrypted at rest. Zero-knowledge architecture. Your funds stay in your wallet.',
  },
];

const pricing = [
  {
    name: 'Starter',
    desc: 'Perfect for trying out AI trading',
    price: '$49',
    features: ['1 Active Agent', 'Basic Analytics', 'Email Support', '10% Performance Fee'],
    featured: false,
  },
  {
    name: 'Pro',
    desc: 'For serious traders',
    price: '$149',
    features: [
      '3 Active Agents',
      'Advanced Analytics',
      'Priority Support',
      'Backtesting Access',
      '15% Performance Fee',
    ],
    featured: true,
  },
  {
    name: 'Elite',
    desc: 'Maximum performance & customization',
    price: '$399',
    features: [
      'Unlimited Agents',
      'Custom Strategies',
      'API Access',
      'White Label Option',
      '20% Performance Fee',
    ],
    featured: false,
  },
];

export default function Home() {
  return (
    <main>
      <div className="max-w-[1400px] mx-auto px-10">
        <Navbar />

        {/* Hero */}
        <section className="py-32 text-center animate-[fadeIn_1s_ease-out]">
          <div className="inline-block px-5 py-2 bg-dark-card border border-primary rounded-full text-sm font-semibold text-primary mb-8 animate-[pulse_2s_ease-in-out_infinite]">
            Powered by Polymarket Builder Grant
          </div>
          <h1 className="text-[88px] font-black leading-[1.1] mb-8 tracking-[-3px] gradient-text">
            AI Agents That
            <br />
            Trade For You
          </h1>
          <p className="text-2xl text-text-dim max-w-[800px] mx-auto mb-12 leading-relaxed">
            Deploy specialized trading agents across prediction markets. Automated
            arbitrage, 24/7 monitoring, and institutional-grade risk management.
          </p>
          <div className="flex gap-5 justify-center">
            <Link href="/agents" className="cta-button">
              Start Free Trial
            </Link>
            <Link
              href="/dashboard"
              className="bg-transparent text-text-main px-8 py-3.5 border-2 border-dark-lighter rounded-lg font-bold text-sm transition-all hover:border-primary hover:bg-primary/10"
            >
              View Live Performance
            </Link>
          </div>
        </section>

        {/* Stats */}
        <section className="grid grid-cols-4 gap-8 my-20">
          {stats.map((s) => (
            <div
              key={s.label}
              className="bg-dark-card p-10 rounded-2xl border border-dark-lighter text-center transition-all hover:-translate-y-1 hover:border-primary"
            >
              <div className="text-5xl font-black text-primary font-mono mb-2">
                {s.number}
              </div>
              <div className="text-text-dim text-sm font-semibold">{s.label}</div>
            </div>
          ))}
        </section>
      </div>

      {/* Features */}
      <section className="py-32" id="features">
        <div className="max-w-[1400px] mx-auto px-10">
          <div className="text-center mb-20">
            <h2 className="text-6xl font-black mb-5 tracking-[-2px]">
              Built For Performance
            </h2>
            <p className="text-xl text-text-dim max-w-[700px] mx-auto">
              Enterprise-grade infrastructure powering the future of prediction
              market trading
            </p>
          </div>
          <div className="grid grid-cols-3 gap-8 mt-16">
            {features.map((f) => (
              <div
                key={f.title}
                className="bg-dark-card p-12 rounded-2xl border border-dark-lighter transition-all duration-400 hover:-translate-y-2 hover:border-primary hover:shadow-[0_20px_60px_rgba(0,240,255,0.2)]"
              >
                <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center text-3xl mb-7">
                  {f.icon}
                </div>
                <h3 className="text-2xl font-bold mb-4">{f.title}</h3>
                <p className="text-text-dim leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-32" id="pricing">
        <div className="max-w-[1400px] mx-auto px-10">
          <div className="text-center mb-20">
            <h2 className="text-6xl font-black mb-5 tracking-[-2px]">
              Simple, Transparent Pricing
            </h2>
            <p className="text-xl text-text-dim">
              Start free, scale as you grow. No hidden fees.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-8 mt-16">
            {pricing.map((p) => (
              <div
                key={p.name}
                className={`bg-dark-card p-12 rounded-3xl border-2 transition-all duration-400 hover:-translate-y-2 relative ${
                  p.featured
                    ? 'border-primary scale-105 shadow-[0_20px_60px_rgba(0,240,255,0.3)]'
                    : 'border-dark-lighter hover:border-primary'
                }`}
              >
                {p.featured && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-primary to-secondary text-dark px-5 py-1.5 rounded-full text-xs font-black uppercase tracking-wider">
                    Most Popular
                  </div>
                )}
                <h3 className="text-2xl font-bold mb-2">{p.name}</h3>
                <p className="text-text-dim text-sm mb-8">{p.desc}</p>
                <div className="text-6xl font-black font-mono mb-1">
                  {p.price}
                  <span className="text-xl text-text-dim">/mo</span>
                </div>
                <ul className="list-none my-10">
                  {p.features.map((feat) => (
                    <li
                      key={feat}
                      className="py-3 flex items-center gap-3 text-text-dim"
                    >
                      <span className="text-success font-black">&#10003;</span>
                      {feat}
                    </li>
                  ))}
                </ul>
                <button
                  className={`w-full py-4 rounded-xl font-bold text-sm cursor-pointer transition-all ${
                    p.featured
                      ? 'cta-button'
                      : 'bg-transparent text-text-main border-2 border-dark-lighter hover:border-primary hover:bg-primary/10'
                  }`}
                >
                  {p.featured ? 'Get Started' : p.name === 'Elite' ? 'Contact Sales' : 'Start Free Trial'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <div className="max-w-[1400px] mx-auto px-10">
        <footer className="py-20 border-t border-dark-lighter mt-32">
          <div className="grid grid-cols-[2fr_1fr_1fr_1fr] gap-16 mb-16">
            <div>
              <h3 className="text-3xl font-black font-mono logo-gradient mb-5">
                PredictAI
              </h3>
              <p className="text-text-dim leading-relaxed">
                The world&apos;s most advanced AI trading platform for prediction
                markets. Built by traders, for traders.
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-5">Product</h4>
              <ul className="list-none space-y-3">
                <li><Link href="/agents" className="text-text-dim hover:text-primary transition-colors">Agent Store</Link></li>
                <li><Link href="#" className="text-text-dim hover:text-primary transition-colors">Backtesting</Link></li>
                <li><Link href="#" className="text-text-dim hover:text-primary transition-colors">Analytics</Link></li>
                <li><Link href="#" className="text-text-dim hover:text-primary transition-colors">API Docs</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-5">Company</h4>
              <ul className="list-none space-y-3">
                <li><Link href="#" className="text-text-dim hover:text-primary transition-colors">About</Link></li>
                <li><Link href="#" className="text-text-dim hover:text-primary transition-colors">Blog</Link></li>
                <li><Link href="#" className="text-text-dim hover:text-primary transition-colors">Careers</Link></li>
                <li><Link href="#" className="text-text-dim hover:text-primary transition-colors">Contact</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-5">Legal</h4>
              <ul className="list-none space-y-3">
                <li><Link href="#" className="text-text-dim hover:text-primary transition-colors">Terms</Link></li>
                <li><Link href="#" className="text-text-dim hover:text-primary transition-colors">Privacy</Link></li>
                <li><Link href="#" className="text-text-dim hover:text-primary transition-colors">Risk Disclosure</Link></li>
              </ul>
            </div>
          </div>
          <div className="pt-10 border-t border-dark-lighter flex justify-between items-center text-text-dim text-sm">
            <p>&copy; 2026 PredictAI Hub. All rights reserved.</p>
            <div className="flex gap-5">
              <Link href="#" className="hover:text-primary transition-colors">X</Link>
              <Link href="#" className="hover:text-primary transition-colors">Discord</Link>
              <Link href="#" className="hover:text-primary transition-colors">GitHub</Link>
            </div>
          </div>
        </footer>
      </div>
    </main>
  );
}
