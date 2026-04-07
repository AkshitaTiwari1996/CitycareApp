'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    role: 'PATIENT' as 'PATIENT' | 'DOCTOR',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const update = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 409) {
          setError('This email is already registered. Try logging in.');
        } else if (data.error && Array.isArray(data.error)) {
          setError(data.error.map((e: any) => e.message).join(', '));
        } else {
          setError(data.error || 'Registration failed. Make sure the database is running.');
        }
        return;
      }

      setSuccess(true);
      setTimeout(() => router.push('/login'), 1500);
    } catch {
      setError('Cannot connect to the server. Make sure MySQL is running and seed data is loaded.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4 font-[family-name:var(--font-geist-sans)]">
      <div className="pointer-events-none fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-emerald-500/[0.05] rounded-full blur-[150px]" />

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
          <p className="text-slate-400 text-sm">Create your account to get started</p>
        </div>

        {/* Success State */}
        {success ? (
          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-3xl p-8 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-emerald-500/20 flex items-center justify-center">
              <svg className="w-8 h-8 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-slate-100 mb-2">Account Created!</h2>
            <p className="text-slate-400 text-sm">Redirecting you to login…</p>
          </div>
        ) : (
          /* Registration Card */
          <div className="bg-slate-900/80 border border-white/5 rounded-3xl p-8 shadow-2xl shadow-black/30">
            <form onSubmit={handleRegister} className="space-y-5">
              {/* Role Selector */}
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-3">
                  I am a…
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => update('role', 'PATIENT')}
                    className={`py-3.5 rounded-xl text-sm font-semibold transition-all duration-200 border ${
                      form.role === 'PATIENT'
                        ? 'bg-teal-500 text-slate-950 border-teal-500 shadow-lg shadow-teal-500/20'
                        : 'bg-slate-950 text-slate-400 border-slate-700/50 hover:border-slate-600'
                    }`}
                  >
                    🩺 Patient
                  </button>
                  <button
                    type="button"
                    onClick={() => update('role', 'DOCTOR')}
                    className={`py-3.5 rounded-xl text-sm font-semibold transition-all duration-200 border ${
                      form.role === 'DOCTOR'
                        ? 'bg-emerald-500 text-slate-950 border-emerald-500 shadow-lg shadow-emerald-500/20'
                        : 'bg-slate-950 text-slate-400 border-slate-700/50 hover:border-slate-600'
                    }`}
                  >
                    👨‍⚕️ Doctor
                  </button>
                </div>
              </div>

              {/* Name Fields */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                    First Name
                  </label>
                  <input
                    type="text"
                    value={form.firstName}
                    onChange={(e) => update('firstName', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700/50 rounded-xl px-4 py-3 text-sm text-slate-100 outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500/30 transition-all placeholder:text-slate-600"
                    placeholder="Akshita"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={form.lastName}
                    onChange={(e) => update('lastName', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700/50 rounded-xl px-4 py-3 text-sm text-slate-100 outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500/30 transition-all placeholder:text-slate-600"
                    placeholder="Tiwari"
                    required
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => update('email', e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700/50 rounded-xl px-4 py-3 text-sm text-slate-100 outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500/30 transition-all placeholder:text-slate-600"
                  placeholder="you@example.com"
                  required
                />
              </div>

              {/* Password */}
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                  Password
                </label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => update('password', e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700/50 rounded-xl px-4 py-3 text-sm text-slate-100 outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500/30 transition-all placeholder:text-slate-600"
                  placeholder="Minimum 6 characters"
                  minLength={6}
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
                {loading ? 'Creating account…' : 'Create Account'}
              </button>
            </form>
          </div>
        )}

        <p className="text-center text-xs text-slate-600 mt-8">
          Already have an account?{' '}
          <Link href="/login" className="text-teal-500 hover:text-teal-400 font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
