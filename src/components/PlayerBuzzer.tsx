import React from 'react';
import { Zap, Trophy, Wifi, AlertCircle, Clock } from 'lucide-react';
import { GameSession, Player, formatPeso } from '../types';

interface PlayerBuzzerProps {
  session: GameSession;
  currentPlayer: Player;
  onBuzz: () => void;
  onLeave: () => void;
}

export const PlayerBuzzer: React.FC<PlayerBuzzerProps> = ({ session, currentPlayer, onBuzz, onLeave }) => {
  const latestPlayer = session.players.find((p) => p.id === currentPlayer.id) || currentPlayer;
  const isMyBuzz = session.buzzedPlayerId === latestPlayer.id;
  const buzzerActive = session.buzzerState === 'active';
  const someoneElseBuzzed = session.buzzerState === 'buzzed' && !isMyBuzz;
  const buzzedPlayerName = session.players.find((p) => p.id === session.buzzedPlayerId)?.name;

  const sortedPlayers = [...session.players].sort((a, b) => b.score - a.score);
  const myRank = sortedPlayers.findIndex((p) => p.id === latestPlayer.id) + 1;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between p-6 select-none">
      {/* Top Bar */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-bold text-slate-300">{latestPlayer.name}</span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-amber-400 font-mono font-bold text-xs tabular-nums">
            <Trophy className="w-3.5 h-3.5" />
            {formatPeso(latestPlayer.score)}
          </div>
          <button onClick={onLeave} className="text-xs text-slate-400 hover:text-white">Leave</button>
        </div>
      </div>

      {/* Main Buzzer Area */}
      <div className="flex-1 flex flex-col items-center justify-center py-8 space-y-6">
        {session.status === 'lobby' && (
          <div className="text-center space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center mx-auto animate-bounce">
              <Wifi className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-white">You're in the Lobby!</h2>
            <p className="text-sm text-slate-400">Waiting for the host to start the game...</p>
          </div>
        )}

        {session.status === 'playing' && (
          <>
            {session.currentQuestion ? (
              <div className="w-full max-w-sm p-6 rounded-2xl bg-slate-900 border border-slate-800 text-center space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-amber-400 uppercase tracking-widest">
                  <span>{formatPeso(session.currentQuestion.question.value)} Clue</span>
                  <span className="flex items-center gap-1 font-mono tabular-nums">
                    <Clock className="w-3.5 h-3.5" />
                    {session.timer}s
                  </span>
                </div>
                <p className="text-sm text-white font-medium">
                  {session.currentQuestion.question.questionText}
                </p>
              </div>
            ) : (
              <div className="text-center space-y-2">
                <h3 className="text-lg font-bold text-white">Watch the Host Screen</h3>
                <p className="text-xs text-slate-400">Waiting for the next clue...</p>
              </div>
            )}

            {/* Massive Buzzer Button */}
            <div className="relative flex flex-col items-center justify-center py-4 gap-3">
              <button
                onClick={onBuzz}
                disabled={!buzzerActive}
                className={`w-56 h-56 sm:w-64 sm:h-64 rounded-full font-black text-3xl sm:text-4xl tracking-wider uppercase transition-all duration-150 shadow-2xl flex flex-col items-center justify-center gap-2 ${
                  isMyBuzz
                    ? 'bg-emerald-500 text-slate-950 scale-95 ring-8 ring-emerald-500/30 shadow-emerald-500/50'
                    : buzzerActive
                    ? 'bg-gradient-to-tr from-amber-600 to-amber-400 text-slate-950 hover:scale-105 active:scale-95 shadow-amber-500/50 cursor-pointer animate-pulse'
                    : someoneElseBuzzed
                    ? 'bg-red-950/50 border-2 border-red-500/50 text-red-400 cursor-not-allowed opacity-75'
                    : 'bg-slate-900 border-2 border-slate-800 text-slate-600 cursor-not-allowed'
                }`}
              >
                <Zap className="w-12 h-12 fill-current" />
                {isMyBuzz ? 'YOU BUZZED!' : buzzerActive ? 'BUZZ!' : someoneElseBuzzed ? 'LOCKED OUT' : 'WAITING'}
              </button>
              {someoneElseBuzzed && buzzedPlayerName && (
                <p className="text-xs text-red-400 font-semibold">{buzzedPlayerName} buzzed first!</p>
              )}
            </div>
          </>
        )}

        {session.status === 'ended' && (
          <div className="w-full max-w-md space-y-6 text-center">
            <div className="space-y-2">
              <Trophy className="w-16 h-16 text-amber-400 mx-auto" />
              <h2 className="text-2xl font-black text-white">Game Complete!</h2>
              <p className="text-sm text-slate-400">
                Rank #{myRank || 1} · Final Score:{' '}
                <span className="text-amber-400 font-bold font-mono">{formatPeso(latestPlayer.score)}</span>
              </p>
            </div>

            <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 text-left space-y-2">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Final Leaderboard</p>
              {sortedPlayers.map((p, idx) => (
                <div key={p.id} className="flex items-center justify-between py-1.5 text-sm border-b border-slate-800/60 last:border-0">
                  <span className={p.id === latestPlayer.id ? 'text-amber-400 font-bold' : 'text-slate-200'}>
                    #{idx + 1} {p.name}
                  </span>
                  <span className="font-mono font-bold text-amber-400 tabular-nums">{formatPeso(p.score)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer Status */}
      <div className="text-center pb-4 text-xs text-slate-500 flex items-center justify-center gap-1.5">
        <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
        Jeopardy Arena Wireless Buzzer
      </div>
    </div>
  );
};
