'use client';

import Link from 'next/link';

export default function Navbar() {
  return (
    <nav className="max-w-[1400px] mx-auto px-10 py-8 flex justify-between items-center sticky top-0 z-50 backdrop-blur-md">
      <Link href="/" className="text-3xl font-black font-mono logo-gradient">
        PredictAI
      </Link>
      <ul className="flex gap-10 list-none">
        <li>
          <Link
            href="/agents"
            className="text-text-dim font-semibold text-sm hover:text-primary transition-colors"
          >
            Agents
          </Link>
        </li>
        <li>
          <Link
            href="#features"
            className="text-text-dim font-semibold text-sm hover:text-primary transition-colors"
          >
            Features
          </Link>
        </li>
        <li>
          <Link
            href="#pricing"
            className="text-text-dim font-semibold text-sm hover:text-primary transition-colors"
          >
            Pricing
          </Link>
        </li>
        <li>
          <Link
            href="/dashboard"
            className="text-text-dim font-semibold text-sm hover:text-primary transition-colors"
          >
            Dashboard
          </Link>
        </li>
      </ul>
      <Link href="/dashboard" className="cta-button">
        Launch App
      </Link>
    </nav>
  );
}
