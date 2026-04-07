import React from "react";
import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-[family-name:var(--font-geist-sans)]">
      {/* ─── Navigation ────────────────────────────────────────────── */}
      <nav className="fixed w-full z-50 top-0 bg-slate-950/70 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-400 to-emerald-500 flex items-center justify-center shadow-lg shadow-teal-500/20">
                <span className="text-lg font-black text-slate-950">C</span>
              </div>
              <span className="font-extrabold text-[1.4rem] tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-teal-300 to-emerald-400">
                CityCare
              </span>
            </div>

            {/* Nav Links */}
            <div className="hidden md:flex items-center gap-10">
              <Link
                href="#features"
                className="text-sm text-slate-400 font-medium hover:text-teal-400 transition-colors duration-200"
              >
                Features
              </Link>
              <Link
                href="/search"
                className="text-sm text-slate-400 font-medium hover:text-teal-400 transition-colors duration-200"
              >
                Find Doctors
              </Link>
              <Link
                href="/dashboard"
                className="text-sm text-slate-400 font-medium hover:text-teal-400 transition-colors duration-200"
              >
                Dashboard
              </Link>
            </div>

            {/* CTA */}
            <div className="flex items-center gap-4">
              <Link
                href="/login"
                className="hidden sm:block text-sm font-medium text-slate-400 hover:text-slate-100 transition-colors"
              >
                Log in
              </Link>
              <Link
                href="/search"
                className="px-5 py-2.5 rounded-full text-sm font-semibold bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 transition-all duration-300 hover:shadow-[0_0_24px_rgba(45,212,191,0.35)] hover:scale-[1.03] active:scale-95"
              >
                Book Consult
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* ─── Hero ──────────────────────────────────────────────────── */}
      <main className="relative pt-36 pb-24 lg:pt-52 lg:pb-36 overflow-hidden">
        {/* Ambient blurs */}
        <div className="pointer-events-none absolute top-[-200px] left-1/2 -translate-x-1/2 w-[900px] h-[900px] bg-teal-500/[0.07] rounded-full blur-[160px]" />
        <div className="pointer-events-none absolute bottom-[-100px] right-[-200px] w-[500px] h-[500px] bg-emerald-500/[0.05] rounded-full blur-[120px]" />

        <div className="max-w-4xl mx-auto px-6 lg:px-8 relative z-10 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full border border-teal-500/20 bg-teal-500/[0.07] text-teal-400 text-xs sm:text-sm font-medium mb-10">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-500" />
            </span>
            Real-Time Slot Booking — New Delhi
          </div>

          {/* Headline */}
          <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-[1.1] mb-8">
            Healthcare,
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 via-emerald-300 to-teal-500">
              Synchronized.
            </span>
          </h1>

          {/* Subheadline */}
          <p className="max-w-2xl mx-auto text-lg md:text-xl text-slate-400 leading-relaxed font-light mb-12">
            Instantly discover top-rated specialists near you and secure
            verified appointments with{" "}
            <span className="text-slate-200 font-medium">
              zero risk of double-booking
            </span>
            . Your health, on your schedule.
          </p>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              href="/search"
              className="group relative w-full sm:w-auto"
            >
              <div className="absolute -inset-[2px] rounded-full bg-gradient-to-r from-teal-500 to-emerald-500 opacity-20 blur-sm group-hover:opacity-50 transition-opacity duration-500" />
              <div className="relative px-8 py-4 bg-slate-900 border border-slate-700/40 rounded-full text-slate-100 font-semibold hover:border-teal-500/40 transition-all duration-300 flex items-center justify-center gap-2.5">
                <span>Find a Doctor</span>
                <svg
                  className="w-4 h-4 text-teal-400 group-hover:translate-x-0.5 transition-transform"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
            </Link>
            <Link
              href="/dashboard"
              className="px-8 py-4 rounded-full text-slate-950 font-semibold bg-white hover:bg-slate-200 transition-colors duration-200 w-full sm:w-auto text-center"
            >
              Are you a Provider?
            </Link>
          </div>
        </div>
      </main>

      {/* ─── Features ──────────────────────────────────────────────── */}
      <section
        id="features"
        className="py-24 bg-slate-900/30 border-t border-white/5"
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              Built for{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-emerald-400">
                reliability
              </span>
            </h2>
            <p className="text-slate-400 max-w-xl mx-auto">
              Every layer of CityCare is engineered to prevent conflicts, protect
              data, and deliver instant results.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Card 1 */}
            <div className="p-8 rounded-3xl bg-slate-900/80 border border-white/5 hover:border-teal-500/25 transition-all duration-300 group">
              <div className="w-12 h-12 rounded-2xl bg-teal-500/10 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-teal-500/15 transition-all duration-300">
                <svg
                  className="w-6 h-6 text-teal-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-3 text-slate-100">
                Pessimistic Row Locks
              </h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Our MySQL stored procedures use{" "}
                <code className="text-teal-400/80 text-xs bg-teal-500/5 px-1.5 py-0.5 rounded">
                  SELECT … FOR UPDATE
                </code>{" "}
                to guarantee zero double-bookings under concurrent load.
              </p>
            </div>

            {/* Card 2 */}
            <div className="p-8 rounded-3xl bg-slate-900/80 border border-white/5 hover:border-emerald-500/25 transition-all duration-300 group">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-emerald-500/15 transition-all duration-300">
                <svg
                  className="w-6 h-6 text-emerald-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-3 text-slate-100">
                Spatial Proximity Engine
              </h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Discover clinics near you in New Delhi using MySQL spatial
                indexes and{" "}
                <code className="text-emerald-400/80 text-xs bg-emerald-500/5 px-1.5 py-0.5 rounded">
                  ST_Distance_Sphere
                </code>{" "}
                for rapid geoqueries.
              </p>
            </div>

            {/* Card 3 */}
            <div className="p-8 rounded-3xl bg-slate-900/80 border border-white/5 hover:border-cyan-500/25 transition-all duration-300 group">
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-cyan-500/15 transition-all duration-300">
                <svg
                  className="w-6 h-6 text-cyan-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-3 text-slate-100">
                Trigger-Driven Ratings
              </h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Post-consultation feedback triggers MySQL events that instantly
                recalculate doctor ratings — no stale data, ever.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Stats strip ───────────────────────────────────────────── */}
      <section className="py-16 border-t border-white/5">
        <div className="max-w-5xl mx-auto px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <p className="text-4xl font-extrabold text-teal-400">500+</p>
            <p className="text-sm text-slate-500 mt-1">Verified Doctors</p>
          </div>
          <div>
            <p className="text-4xl font-extrabold text-slate-100">120+</p>
            <p className="text-sm text-slate-500 mt-1">Partner Clinics</p>
          </div>
          <div>
            <p className="text-4xl font-extrabold text-emerald-400">99.9%</p>
            <p className="text-sm text-slate-500 mt-1">Uptime SLA</p>
          </div>
          <div>
            <p className="text-4xl font-extrabold text-slate-100">0</p>
            <p className="text-sm text-slate-500 mt-1">Double Bookings</p>
          </div>
        </div>
      </section>

      {/* ─── Footer ────────────────────────────────────────────────── */}
      <footer className="border-t border-white/5 py-12">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-teal-400 to-emerald-500 flex items-center justify-center">
              <span className="text-sm font-black text-slate-950">C</span>
            </div>
            <span className="font-bold text-sm text-slate-400">
              CityCare · New Delhi
            </span>
          </div>
          <p className="text-xs text-slate-600">
            © 2026 CityCare. Built with Next.js, MySQL 8, and TailwindCSS.
          </p>
        </div>
      </footer>
    </div>
  );
}
