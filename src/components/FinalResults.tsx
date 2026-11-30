import React, { useEffect } from 'react';
import { Trophy, Medal, ArrowLeft, History, CheckCircle2, XCircle, Power } from 'lucide-react';
import confetti from 'canvas-confetti';
import { GameSession, formatPeso } from '../types';
import { soundManager } from '../utils/soundEffects';

interface FinalResultsProps {
  session: GameSession;
  onBackToDashboard: () => void;
  onViewHistory?: () => void;
  onCloseActiveSession?: () => void;
  isSessionClosed?: boolean;
  isProjector?: boolean;
}

export const FinalResults: React.FC<FinalResultsProps> = ({
  session,
  onBackToDashboard,
  onViewHistory,
  onCloseActiveSession,
  isSessionClosed = false,
  isProjector = false,
}) => {
  const sortedPlayers = [...session.players].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return b.correctCount - a.correctCount;
  });

  const first = sortedPlayers[0];
  const second = sortedPlayers[1];
  const third = sortedPlayers[2];

  useEffect(() => {
    soundManager.stopBackgroundMusic();
    soundManager.playVictoryFanfare();

    confetti({
      particleCount: 160,
      spread: 95,
      origin: { y: 0.55 },
    });

    const timer = setTimeout(() => {
      confetti({
        particleCount: 90,
        angle: 60,
        spread: 65,
        origin: { x: 0, y: 0.7 },
      });
      confetti({
        particleCount: 90,
        angle: 120,
        spread: 65,
        origin: { x: 1, y: 0.7 },
      });
    }, 550);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 lg:p-10">
      <div className="max-w-5xl mx-auto space-y-10">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <p className="text-xs font-semibold text-amber-400 uppercase tracking-widest">
              Final Standings
            </p>
            <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              {session.gameTitle}
            </h1>
          </div>

          {!isProjector && (
            <div className="flex flex-wrap items-center gap-3">
              {onCloseActiveSession && (
                <button
                  onClick={onCloseActiveSession}
                  disabled={isSessionClosed}
                  className={`px-4 py-2.5 rounded-xl font-semibold text-xs transition flex items-center gap-2 border ${
                    isSessionClosed
                      ? 'bg-slate-900 border-slate-800 text-slate-500 cursor-default'
                      : 'bg-red-500/15 hover:bg-red-500/25 border-red-500/40 text-red-300'
                  }`}
                >
                  <Power className="w-4 h-4" />
                  {isSessionClosed ? 'Active Session Closed' : 'Close Active Session'}
                </button>
              )}
              {onViewHistory && (
                <button
                  onClick={onViewHistory}
                  className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 font-semibold text-xs transition flex items-center gap-2"
                >
                  <History className="w-4 h-4 text-amber-400" />
                  Game History
                </button>
              )}
              <button
                onClick={onBackToDashboard}
                className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Dashboard
              </button>
            </div>
          )}
        </div>

        {/* Top 3 Podium */}
        {sortedPlayers.length === 0 ? (
          <div className="p-12 rounded-2xl bg-slate-900 border border-slate-800 text-center space-y-2">
            <Trophy className="w-12 h-12 text-slate-600 mx-auto" />
            <p className="text-slate-400 text-sm">No players participated in this session.</p>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end pt-4">
              {/* 2nd Place (Left on desktop) */}
              <div className="order-2 md:order-1">
                {second ? (
                  <div className="p-6 rounded-2xl bg-slate-900 border border-slate-700 text-center space-y-3 md:min-h-[210px] flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="w-12 h-12 rounded-full bg-slate-300/15 text-slate-300 border border-slate-400/40 flex items-center justify-center mx-auto font-black text-lg">
                        2
                      </div>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">2nd Place</p>
                      <h3 className="text-xl font-black text-white truncate">{second.name}</h3>
                    </div>
                    <p className="text-2xl font-black font-mono text-slate-200 tabular-nums">
                      {formatPeso(second.score)}
                    </p>
                  </div>
                ) : (
                  <div className="hidden md:block" />
                )}
              </div>

              {/* 1st Place (Center Gold) */}
              <div className="order-1 md:order-2">
                {first && (
                  <div className="p-8 rounded-3xl bg-gradient-to-b from-amber-500/20 to-slate-900 border-2 border-amber-400 text-center space-y-4 md:min-h-[260px] flex flex-col justify-between shadow-2xl shadow-amber-500/15">
                    <div className="space-y-2">
                      <div className="w-16 h-16 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center mx-auto shadow-lg shadow-amber-400/30">
                        <Trophy className="w-9 h-9" />
                      </div>
                      <p className="text-xs font-black text-amber-400 uppercase tracking-widest">Champion · 1st Place</p>
                      <h2 className="text-2xl sm:text-3xl font-black text-white truncate">{first.name}</h2>
                    </div>
                    <p className="text-3xl sm:text-4xl font-black font-mono text-amber-400 tabular-nums">
                      {formatPeso(first.score)}
                    </p>
                  </div>
                )}
              </div>

              {/* 3rd Place (Right on desktop) */}
              <div className="order-3">
                {third ? (
                  <div className="p-6 rounded-2xl bg-slate-900 border border-amber-700/40 text-center space-y-3 md:min-h-[185px] flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="w-11 h-11 rounded-full bg-amber-700/20 text-amber-500 border border-amber-600/40 flex items-center justify-center mx-auto font-black text-base">
                        3
                      </div>
                      <p className="text-xs font-bold text-amber-500/90 uppercase tracking-widest">3rd Place</p>
                      <h3 className="text-xl font-black text-white truncate">{third.name}</h3>
                    </div>
                    <p className="text-2xl font-black font-mono text-amber-300 tabular-nums">
                      {formatPeso(third.score)}
                    </p>
                  </div>
                ) : (
                  <div className="hidden md:block" />
                )}
              </div>
            </div>

            {/* Complete Leaderboard of Everyone Who Joined */}
            <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Medal className="w-5 h-5 text-amber-400" />
                  All Participants ({sortedPlayers.length})
                </h3>
                <span className="text-xs text-slate-400">Final Scores in Philippine Peso (₱)</span>
              </div>

              <div className="divide-y divide-slate-800">
                {sortedPlayers.map((player, index) => (
                  <div
                    key={player.id}
                    className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-slate-800/40 transition"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono font-black text-sm shrink-0 tabular-nums ${
                          index === 0
                            ? 'bg-amber-400 text-slate-950'
                            : index === 1
                            ? 'bg-slate-300 text-slate-950'
                            : index === 2
                            ? 'bg-amber-700 text-white'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {index + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-white truncate">{player.name}</p>
                        <div className="flex items-center gap-3 text-xs text-slate-400 tabular-nums">
                          <span className="flex items-center gap-1 text-emerald-400">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {player.correctCount} correct
                          </span>
                          <span className="flex items-center gap-1 text-red-400">
                            <XCircle className="w-3.5 h-3.5" />
                            {player.incorrectCount} wrong
                          </span>
                        </div>
                      </div>
                    </div>

                    <span
                      className={`text-lg font-black font-mono tabular-nums shrink-0 ${
                        player.score >= 0 ? 'text-amber-400' : 'text-red-400'
                      }`}
                    >
                      {formatPeso(player.score)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
