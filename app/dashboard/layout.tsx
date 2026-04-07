import React from 'react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex font-sans">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col pt-8">
        <div className="px-6 pb-8 border-b border-slate-800/50 mb-6">
          <a href="/" className="font-extrabold text-2xl tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-emerald-400 flex items-center gap-2">
            CityCare
          </a>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 text-sm font-medium">
          <a href="/dashboard" className="flex items-center px-4 py-3 bg-teal-500/10 text-teal-400 rounded-xl relative overflow-hidden group">
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-teal-400 rounded-r-md"></div>
            <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
            Overview
          </a>
          <a href="/search" className="flex items-center px-4 py-3 text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 rounded-xl transition-all">
            <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            Find Specialists
          </a>
        </nav>
        
        <div className="p-4 border-t border-slate-800">
           <button className="flex w-full items-center px-4 py-3 text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors font-medium text-sm">
             <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
             Log out
           </button>
        </div>
      </aside>

      {/* Main Content Pane */}
      <main className="flex-1 overflow-auto flex flex-col">
        <header className="h-20 border-b border-slate-800 flex items-center justify-end px-8 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-10">
           <div className="w-10 h-10 rounded-full bg-slate-800 border-2 border-slate-700 flex items-center justify-center overflow-hidden">
             <span className="font-bold text-sm text-teal-400">CC</span>
           </div>
        </header>

        <div className="p-8 pb-20">
          {children}
        </div>
      </main>
    </div>
  );
}
