'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Login failed');
        return;
      }

      // Store token + role in localStorage for client-side usage
      localStorage.setItem('cc_token', data.token);
      localStorage.setItem('cc_role', data.role);
      localStorage.setItem('cc_userId', data.userId);

      router.push('/dashboard');
    } catch (err) {
      setError('Network error. Is the server running?');
    } finally {
      setLoading(false);
    }
  };

  // Quick-fill demo credentials
  const fillDemo = (type: 'patient' | 'doctor') => {
    if (type === 'patient') {
      setEmail('akshita.t@patient.local');
      setPassword('password123');
    } else {
      setEmail('dr.sharma@citycare.local');
      setPassword('password123');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4 font-[family-name:var(--font-geist-sans)]">
      {/* Ambient glow */}
      <div className="pointer-events-none fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-teal-500/[0.06] rounded-full blur-[150px]" />

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-10">
          <Link href="/" className="inline-flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-400 to-emerald-500 flex items-center justify-center shadow-lg shadow-teal-500/20">
              <span className="text-lg font-black text-slate-950">C</span>
            </div>
            <span className="font-extrabold text-2xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-teal-300 to-emerald-400">
              CityCare
            </span>
          </Link>
          <p className="text-slate-400 text-sm">Sign in to manage your appointments</p>
        </div>

        {/* Card */}
        <div className="bg-slate-900/80 border border-white/5 rounded-3xl p-8 shadow-2xl shadow-black/30">
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700/50 rounded-xl px-4 py-3.5 text-sm text-slate-100 outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500/30 transition-all placeholder:text-slate-600"
                placeholder="you@example.com"
                required
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700/50 rounded-xl px-4 py-3.5 text-sm text-slate-100 outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500/30 transition-all placeholder:text-slate-600"
                placeholder="••••••••"
                required
              />
            </div>

            {error && (
              <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm px-4 py-3 rounded-xl">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 transition-all duration-300 hover:shadow-[0_0_24px_rgba(45,212,191,0.3)] hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          {/* Demo credentials */}
          <div className="mt-8 pt-6 border-t border-white/5">
            <p className="text-xs text-slate-500 text-center mb-4 uppercase tracking-wider font-medium">
              Quick Demo Access
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => fillDemo('patient')}
                className="py-3 px-4 rounded-xl bg-slate-800/60 border border-slate-700/30 text-slate-300 text-xs font-medium hover:bg-slate-800 hover:border-teal-500/20 transition-all duration-200"
              >
                🩺 Login as Patient
              </button>
              <button
                onClick={() => fillDemo('doctor')}
                className="py-3 px-4 rounded-xl bg-slate-800/60 border border-slate-700/30 text-slate-300 text-xs font-medium hover:bg-slate-800 hover:border-emerald-500/20 transition-all duration-200"
              >
                👨‍⚕️ Login as Doctor
              </button>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-slate-600 mt-8">
          Don&apos;t have an account?{' '}
          <Link href="/register" className="text-teal-500 hover:text-teal-400 font-medium">
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
}
