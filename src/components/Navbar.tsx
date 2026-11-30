import React from 'react';
import { Trophy, Play, BookOpen, Settings, History, Home } from 'lucide-react';

interface NavbarProps {
  currentView: string;
  setCurrentView: (view: string) => void;
  activeSessionId: string | null;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, setCurrentView, activeSessionId }) => {
  return (
    <header className="flex items-center justify-between gap-8 px-6 py-4 bg-slate-900 border-b border-slate-800 text-white shrink-0">
      {/* Zone 1: Single text element wordmark */}
      <div 
        onClick={() => setCurrentView('landing')} 
        className="flex items-center gap-2.5 cursor-pointer whitespace-nowrap shrink-0 group"
      >
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-amber-500 text-slate-950 font-black shadow-lg shadow-amber-500/20 group-hover:scale-105 transition">
          <Trophy className="w-5 h-5" />
        </div>
        <div>
          <span className="text-lg font-bold tracking-tight text-white">Jeopardy Arena</span>
          <span className="hidden sm:block text-[10px] text-amber-400 font-medium tracking-widest uppercase">Live Game Platform</span>
        </div>
      </div>

      {/* Zone 2: 4-5 clean single-line navigation links */}
      <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
        <button 
          onClick={() => setCurrentView('landing')}
          className={`hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${currentView === 'landing' ? 'text-amber-400 font-semibold' : ''}`}
        >
          <Home className="w-4 h-4" />
          Home
        </button>
        <button 
          onClick={() => setCurrentView('dashboard')}
          className={`hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${currentView === 'dashboard' ? 'text-amber-400 font-semibold' : ''}`}
        >
          <Settings className="w-4 h-4" />
          Dashboard and Game Library
        </button>
        {activeSessionId && (
          <button 
            onClick={() => setCurrentView('gameplay')}
            className={`hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 text-emerald-400 font-semibold animate-pulse`}
          >
            <Play className="w-4 h-4" />
            Active Session
          </button>
        )}
        <button 
          onClick={() => setCurrentView('history')}
          className={`hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${currentView === 'history' ? 'text-amber-400 font-semibold' : ''}`}
        >
          <History className="w-4 h-4" />
          History
        </button>
        <button 
          onClick={() => setCurrentView('help')}
          className={`hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${currentView === 'help' ? 'text-amber-400 font-semibold' : ''}`}
        >
          <BookOpen className="w-4 h-4" />
          Help Center
        </button>
      </nav>

      {/* Zone 3: 1 primary action */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          onClick={() => setCurrentView('projector')}
          className="px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-400 rounded-lg hover:bg-amber-300 transition shadow-md shadow-amber-400/25 whitespace-nowrap shrink-0 flex items-center gap-1.5"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          Projector Mode
        </button>
      </div>
    </header>
  );
};
