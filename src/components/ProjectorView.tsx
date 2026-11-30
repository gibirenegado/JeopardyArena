import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Trophy, Tv, ArrowLeft, Zap, Clock, Crown, Users } from 'lucide-react';
import { GameSession, formatPeso } from '../types';
import { FinalResults } from './FinalResults';
import { AudioControls } from './AudioControls';
import { IntroVideoModal } from './IntroVideoModal';

interface ProjectorViewProps {
  session: GameSession | null;
  onBack: () => void;
  isStandaloneProjector?: boolean;
}

export const ProjectorView: React.FC<ProjectorViewProps> = ({
  session,
  onBack,
  isStandaloneProjector = false,
}) => {
  if (!session) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6 space-y-4">
        <Tv className="w-16 h-16 text-amber-400 animate-pulse" />
        <h1 className="text-3xl font-black text-white">Projector Presentation Mode</h1>
        <p className="text-slate-400 text-sm text-center max-w-md">
          No active game session found. Launch a live game from the Host Dashboard, then open the Projector URL on your extended display.
        </p>
        <button
          onClick={onBack}
          className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </button>
      </div>
    );
  }

  if (session.status === 'ended') {
    return <FinalResults session={session} onBackToDashboard={onBack} isProjector />;
  }

  if (session.showIntroVideo) {
    return <IntroVideoModal isProjector gameTitle={session.gameTitle} />;
  }

  const currentQ = session.currentQuestion;
  const buzzedPlayer = session.players.find((p) => p.id === session.buzzedPlayerId);
  const sortedPlayers = [...session.players].sort((a, b) => b.score - a.score);
  const topScore = sortedPlayers[0]?.score ?? 0;
  const joinUrl = `${window.location.origin}?pin=${session.pin}`;

  return (
    <div className="min-h-screen bg-blue-950 text-white flex flex-col justify-between p-8 select-none">
      {/* Top Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-blue-900">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-black">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight">{session.gameTitle}</h1>
            <p className="text-xs text-amber-400 font-mono tabular-nums">Game PIN: {session.pin}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <AudioControls />
          {currentQ && (
            <div className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-900 border border-blue-700 text-amber-300 font-mono text-sm font-bold tabular-nums">
              <Clock className="w-4 h-4" />
              {session.timer}s
            </div>
          )}
          {!isStandaloneProjector && (
            <button
              onClick={onBack}
              className="px-4 py-2 rounded-xl bg-blue-900/50 hover:bg-blue-900 text-slate-300 text-xs font-semibold transition"
            >
              Exit Projector View
            </button>
          )}
        </div>
      </div>

      {/* Center Stage */}
      <div className="flex-1 flex flex-col items-center justify-center py-8 max-w-6xl mx-auto w-full space-y-8">
        {session.status === 'lobby' ? (
          <div className="w-full max-w-4xl p-10 rounded-3xl bg-blue-900/70 border-2 border-amber-400/40 grid grid-cols-1 md:grid-cols-2 gap-8 items-center shadow-2xl">
            <div className="flex flex-col items-center text-center space-y-5">
              <span className="px-4 py-1.5 rounded-full bg-amber-500 text-slate-950 font-black text-xs uppercase tracking-widest">
                Scan or Enter PIN to Join
              </span>
              <div className="text-6xl font-black font-mono tracking-widest text-white">
                {session.pin}
              </div>
              <div className="p-4 rounded-2xl bg-white shadow-xl">
                <QRCodeSVG value={joinUrl} size={200} level="M" />
              </div>
              <p className="text-xs text-blue-200">{window.location.host}</p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2 text-amber-300 font-black text-lg">
                <Users className="w-5 h-5" />
                Players Joined ({session.players.length})
              </div>
              {session.players.length === 0 ? (
                <p className="text-sm text-blue-200/80">Waiting for players to scan the QR code...</p>
              ) : (
                <div className="flex flex-wrap gap-2.5 max-h-[280px] overflow-y-auto">
                  {session.players.map((p) => (
                    <span
                      key={p.id}
                      className="px-4 py-2 rounded-xl bg-blue-950 border border-blue-700 text-sm font-bold text-white"
                    >
                      {p.name}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : currentQ ? (
          <div className="w-full p-12 rounded-3xl bg-blue-900/80 border-2 border-amber-500/40 text-center space-y-8 shadow-2xl">
            <span className="px-6 py-2 rounded-full bg-amber-500 text-slate-950 font-black text-sm uppercase tracking-widest">
              {currentQ.categoryName} — {formatPeso(currentQ.question.value)}
            </span>
            <h2 className="text-4xl sm:text-5xl font-black text-white leading-tight">
              {currentQ.question.questionText}
            </h2>

            {currentQ.question.options && currentQ.question.options.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl mx-auto">
                {currentQ.question.options.map((opt, idx) => (
                  <div key={idx} className="px-5 py-3.5 rounded-xl bg-blue-950/80 border border-blue-700/60 text-lg font-bold text-slate-100">
                    {String.fromCharCode(65 + idx)}. {opt}
                  </div>
                ))}
              </div>
            )}

            {buzzedPlayer && (
              <div className="inline-flex items-center gap-3 px-6 py-3 rounded-2xl bg-amber-500 text-slate-950 font-black text-xl shadow-xl">
                <Zap className="w-6 h-6 fill-current" />
                {buzzedPlayer.name} Buzzed In!
              </div>
            )}

            {currentQ.revealedAnswer && currentQ.question.answer && (
              <div className="p-6 rounded-2xl bg-emerald-950/70 border border-emerald-400/40 text-emerald-300 text-3xl font-black">
                {currentQ.question.answer}
              </div>
            )}
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <div
              className="grid gap-6 min-w-[700px]"
              style={{
                gridTemplateColumns: `repeat(${Math.max(session.categories.length, 1)}, minmax(150px, 1fr))`,
              }}
            >
              {session.categories.map((cat) => (
                <div key={cat.id} className="p-5 rounded-2xl bg-blue-900/60 border border-blue-800 text-center space-y-4 shadow-xl">
                  <h3 className="text-sm font-black text-amber-300 tracking-wider uppercase min-h-[40px] flex items-center justify-center">
                    {cat.categoryName}
                  </h3>
                  <div className="space-y-2">
                    {cat.questions.map((q) => (
                      <div key={q.id} className={`py-3 rounded-xl font-black text-xl tabular-nums ${q.answered ? 'text-slate-600 bg-blue-950/40' : 'text-amber-400 bg-blue-800/60'}`}>
                        {q.answered ? '—' : formatPeso(q.value)}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Live Scoreboard Footer */}
      <div className="p-5 rounded-2xl bg-blue-900/50 border border-blue-900 flex flex-wrap items-center justify-center gap-4">
        {sortedPlayers.length === 0 ? (
          <span className="text-sm text-blue-200/70">Waiting for players to join with PIN {session.pin}...</span>
        ) : (
          sortedPlayers.map((p, idx) => {
            const isLeader = idx === 0 && p.score === topScore && p.score > 0;
            return (
              <div
                key={p.id}
                className={`px-5 py-3 rounded-xl border flex items-center gap-3 shrink-0 shadow-lg ${
                  isLeader
                    ? 'bg-amber-500/20 border-amber-400'
                    : 'bg-blue-950 border-blue-800/80'
                }`}
              >
                {isLeader && <Crown className="w-4 h-4 text-amber-400" />}
                <span className="text-sm font-bold text-slate-100">{p.name}</span>
                <span className="text-lg font-black font-mono text-amber-400 tabular-nums">
                  {formatPeso(p.score)}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
