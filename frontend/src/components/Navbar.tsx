'use client';

import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();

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
        {user && (
          <li>
            <Link
              href="/dashboard"
              className="text-text-dim font-semibold text-sm hover:text-primary transition-colors"
            >
              Dashboard
            </Link>
          </li>
        )}
      </ul>
      {user ? (
        <div className="flex items-center gap-4">
          <span className="text-text-dim text-sm font-mono">{user.username}</span>
          <button
            onClick={logout}
            className="text-text-dim text-sm font-semibold hover:text-danger transition-colors cursor-pointer bg-transparent border-none"
          >
            Logout
          </button>
          <Link href="/dashboard" className="cta-button">
            Dashboard
          </Link>
        </div>
      ) : (
        <div className="flex items-center gap-4">
          <Link
            href="/login"
            className="text-text-dim font-semibold text-sm hover:text-primary transition-colors"
          >
            Sign In
          </Link>
          <Link href="/register" className="cta-button">
            Get Started
          </Link>
        </div>
      )}
    </nav>
  );
}
