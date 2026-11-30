import React, { useState, useEffect } from 'react';
import { Users, Sparkles, Tv, Zap, ArrowRight, QrCode, Loader2 } from 'lucide-react';

interface LandingPageProps {
  setCurrentView: (view: string) => void;
  onJoinGamePin: (pin: string, name: string) => void;
  initialPin?: string | null;
  joinError?: string | null;
  joining?: boolean;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  setCurrentView,
  onJoinGamePin,
  initialPin,
  joinError,
  joining,
}) => {
  const [pinInput, setPinInput] = useState(initialPin || '');
  const [nameInput, setNameInput] = useState('');
  const [showJoinModal, setShowJoinModal] = useState(Boolean(initialPin));

  useEffect(() => {
    if (initialPin) {
      setPinInput(initialPin);
      setShowJoinModal(true);
    }
  }, [initialPin]);

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() && nameInput.trim()) {
      onJoinGamePin(pinInput.trim(), nameInput.trim());
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-32 px-6 flex flex-col items-center text-center">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-500/10 via-slate-950 to-slate-950 pointer-events-none" />
        
        <div className="relative z-10 max-w-4xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold tracking-wide uppercase">
            <Sparkles className="w-3.5 h-3.5" />
            AI-Powered Jeopardy Game Platform
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-white text-balance">
            The Ultimate <span className="text-amber-400">Jeopardy Arena</span> Experience
          </h1>

          <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto font-normal">
            Design custom trivia games in seconds with Gemini AI, host live competitions with lightning-fast wireless buzzers, and project television-grade scoreboards to any screen.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <button
              onClick={() => setCurrentView('dashboard')}
              className="px-6 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm tracking-wide shadow-xl shadow-amber-500/20 transition flex items-center gap-2"
            >
              Host a Game
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setShowJoinModal(true)}
              className="px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-white font-semibold text-sm tracking-wide transition flex items-center gap-2"
            >
              <QrCode className="w-4 h-4 text-amber-400" />
              Join with PIN
            </button>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="py-20 px-6 bg-slate-900/50 border-t border-slate-900">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 hover:border-amber-500/50 transition">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white">AI Question Generator</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Instantly generate professional Jeopardy boards, categories, answers, and Daily Doubles on any topic using advanced Gemini AI.
            </p>
          </div>

          <div className="p-8 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 hover:border-amber-500/50 transition">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white">Real-Time Buzzers</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Players' phones become wireless buzzers via PIN or QR code. Authoritative server arbitration guarantees absolute fairness.
            </p>
          </div>

          <div className="p-8 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 hover:border-amber-500/50 transition">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
              <Tv className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white">Projector Mode</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Dedicated fullscreen TV presentation view displaying the board, question countdowns, and real-time scoreboards.
            </p>
          </div>
        </div>
      </section>

      {/* Join Modal */}
      {showJoinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-800 p-8 shadow-2xl space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-amber-400" />
                Join Live Game
              </h3>
              <button 
                onClick={() => setShowJoinModal(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            {joinError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
                {joinError}
              </div>
            )}

            <form onSubmit={handleJoinSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Game PIN (6 digits)</label>
                <input
                  type="text"
                  maxLength={6}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                  placeholder="e.g. 482910"
                  required
                  className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono text-center text-lg tracking-widest focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Your Display Name</label>
                <input
                  type="text"
                  maxLength={24}
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="e.g. Alex"
                  required
                  className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-amber-500"
                />
              </div>

              <button
                type="submit"
                disabled={joining}
                className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {joining ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Joining Game...
                  </>
                ) : (
                  'Enter Game Lobby'
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
