'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { getErrorMessage } from '@/lib/api';

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setSubmitting(true);
    try {
      await register(email, username, password);
      router.push('/dashboard');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <Link href="/" className="block text-center text-3xl font-black font-mono logo-gradient mb-10">
          PredictAI
        </Link>

        <div className="bg-dark-card rounded-2xl border border-dark-lighter p-10">
          <h1 className="text-3xl font-black mb-2">Create account</h1>
          <p className="text-text-dim mb-8">Start deploying AI trading agents</p>

          {error && (
            <div className="bg-danger/10 border border-danger rounded-lg p-4 mb-6 text-danger text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs text-text-dim uppercase tracking-wider mb-2">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-3 bg-dark border border-dark-lighter rounded-lg text-text-main text-sm focus:outline-none focus:border-primary"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="block text-xs text-text-dim uppercase tracking-wider mb-2">
                Username
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full p-3 bg-dark border border-dark-lighter rounded-lg text-text-main text-sm focus:outline-none focus:border-primary"
                placeholder="Choose a username"
              />
            </div>
            <div>
              <label className="block text-xs text-text-dim uppercase tracking-wider mb-2">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-3 bg-dark border border-dark-lighter rounded-lg text-text-main text-sm focus:outline-none focus:border-primary"
                placeholder="Create a password"
              />
            </div>
            <div>
              <label className="block text-xs text-text-dim uppercase tracking-wider mb-2">
                Confirm Password
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full p-3 bg-dark border border-dark-lighter rounded-lg text-text-main text-sm focus:outline-none focus:border-primary"
                placeholder="Confirm your password"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full cta-button cursor-pointer border-none disabled:opacity-50"
            >
              {submitting ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-text-dim text-sm mt-8">
            Already have an account?{' '}
            <Link href="/login" className="text-primary hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
