import React, { useState } from 'react';
import { Trophy, Play, BookOpen, Settings, History, Home, Menu, X } from 'lucide-react';

interface NavbarProps {
  currentView: string;
  setCurrentView: (view: string) => void;
  activeSessionId: string | null;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, setCurrentView, activeSessionId }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavigate = (view: string) => {
    setCurrentView(view);
    setMobileMenuOpen(false);
  };

  return (
    <div className="relative shrink-0 bg-slate-900 border-b border-slate-800 text-white z-40">
      <header className="flex items-center justify-between gap-3 sm:gap-8 px-4 sm:px-6 py-3 sm:py-4">
        {/* Zone 1: Single text element wordmark */}
        <div
          onClick={() => handleNavigate('landing')}
          className="flex items-center gap-2.5 cursor-pointer whitespace-nowrap shrink-0 group"
        >
          <div className="flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-500 text-slate-950 font-black shadow-lg shadow-amber-500/20 group-hover:scale-105 transition">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <span className="text-base sm:text-lg font-bold tracking-tight text-white">Jeopardy Arena</span>
            <span className="hidden sm:block text-[10px] text-amber-400 font-medium tracking-widest uppercase">Live Game Platform</span>
          </div>
        </div>

        {/* Zone 2: Desktop single-line navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
          <button
            onClick={() => handleNavigate('landing')}
            className={`hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${currentView === 'landing' ? 'text-amber-400 font-semibold' : ''}`}
          >
            <Home className="w-4 h-4" />
            Home
          </button>
          <button
            onClick={() => handleNavigate('dashboard')}
            className={`hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${currentView === 'dashboard' ? 'text-amber-400 font-semibold' : ''}`}
          >
            <Settings className="w-4 h-4" />
            Dashboard and Game Library
          </button>
          {activeSessionId && (
            <button
              onClick={() => handleNavigate('gameplay')}
              className="hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 text-emerald-400 font-semibold animate-pulse"
            >
              <Play className="w-4 h-4" />
              Active Session
            </button>
          )}
          <button
            onClick={() => handleNavigate('history')}
            className={`hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${currentView === 'history' ? 'text-amber-400 font-semibold' : ''}`}
          >
            <History className="w-4 h-4" />
            History
          </button>
          <button
            onClick={() => handleNavigate('help')}
            className={`hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${currentView === 'help' ? 'text-amber-400 font-semibold' : ''}`}
          >
            <BookOpen className="w-4 h-4" />
            Help Center
          </button>
        </nav>

        {/* Zone 3: Primary action + mobile menu toggle */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            onClick={() => handleNavigate('projector')}
            className="px-3 sm:px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-400 rounded-lg hover:bg-amber-300 transition shadow-md shadow-amber-400/25 whitespace-nowrap shrink-0 flex items-center gap-1.5"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span className="hidden sm:inline">Projector Mode</span>
            <span className="sm:hidden">Projector</span>
          </button>

          <button
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="md:hidden p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav className="md:hidden border-t border-slate-800 bg-slate-900/95 px-4 py-3 flex flex-col gap-1.5 text-sm font-medium text-slate-300">
          <button
            onClick={() => handleNavigate('landing')}
            className={`w-full px-3 py-2.5 rounded-xl text-left flex items-center gap-2.5 transition ${
              currentView === 'landing' ? 'bg-amber-500/15 text-amber-400 font-semibold' : 'hover:bg-slate-800'
            }`}
          >
            <Home className="w-4 h-4" />
            Home
          </button>
          <button
            onClick={() => handleNavigate('dashboard')}
            className={`w-full px-3 py-2.5 rounded-xl text-left flex items-center gap-2.5 transition ${
              currentView === 'dashboard' ? 'bg-amber-500/15 text-amber-400 font-semibold' : 'hover:bg-slate-800'
            }`}
          >
            <Settings className="w-4 h-4" />
            Dashboard and Game Library
          </button>
          {activeSessionId && (
            <button
              onClick={() => handleNavigate('gameplay')}
              className="w-full px-3 py-2.5 rounded-xl text-left flex items-center gap-2.5 text-emerald-400 font-semibold bg-emerald-500/10"
            >
              <Play className="w-4 h-4" />
              Active Session
            </button>
          )}
          <button
            onClick={() => handleNavigate('history')}
            className={`w-full px-3 py-2.5 rounded-xl text-left flex items-center gap-2.5 transition ${
              currentView === 'history' ? 'bg-amber-500/15 text-amber-400 font-semibold' : 'hover:bg-slate-800'
            }`}
          >
            <History className="w-4 h-4" />
            History
          </button>
          <button
            onClick={() => handleNavigate('help')}
            className={`w-full px-3 py-2.5 rounded-xl text-left flex items-center gap-2.5 transition ${
              currentView === 'help' ? 'bg-amber-500/15 text-amber-400 font-semibold' : 'hover:bg-slate-800'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Help Center
          </button>
        </nav>
      )}
    </div>
  );
};
