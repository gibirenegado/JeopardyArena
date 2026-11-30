import React, { useState } from 'react';
import { Trophy, Play, ArrowLeft, Copy, Check, Flag, Crown, Film } from 'lucide-react';
import { GameSession, Question, formatPeso } from '../types';
import { AudioControls } from './AudioControls';

interface GameboardProps {
  session: GameSession;
  onSelectQuestion: (categoryName: string, categoryId: string, question: Question, questionIndex: number) => void;
  onBackToDashboard: () => void;
  onOpenProjector: () => void;
  onPlayIntroVideo: () => void;
  onEndGame: (closeActiveSession: boolean) => void;
}

export const Gameboard: React.FC<GameboardProps> = ({
  session,
  onSelectQuestion,
  onBackToDashboard,
  onOpenProjector,
  onPlayIntroVideo,
  onEndGame,
}) => {
  const [copiedProjector, setCopiedProjector] = useState(false);
  const [showFinishModal, setShowFinishModal] = useState(false);
  const [closeSessionOnFinish, setCloseSessionOnFinish] = useState(false);

  const copyProjectorLink = () => {
    const url = `${window.location.origin}?mode=projector&pin=${session.pin}`;
    navigator.clipboard.writeText(url);
    setCopiedProjector(true);
    setTimeout(() => setCopiedProjector(false), 2000);
  };

  const sortedPlayers = [...session.players].sort((a, b) => b.score - a.score);
  const topScore = sortedPlayers[0]?.score ?? 0;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 lg:p-10 flex flex-col justify-between">
      <div className="max-w-7xl mx-auto w-full space-y-6">
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-4">
            <button
              onClick={onBackToDashboard}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 transition"
              title="Back to Dashboard"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-xl font-black text-white">{session.gameTitle}</h1>
              <p className="text-xs text-amber-400 font-mono tabular-nums">
                PIN: {session.pin} · {session.players.length} Players Connected
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <AudioControls />
            <button
              onClick={onPlayIntroVideo}
              className="px-3.5 py-2 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/40 text-indigo-300 font-semibold text-xs transition flex items-center gap-1.5"
            >
              <Film className="w-3.5 h-3.5" />
              Intro Video
            </button>
            <button
              onClick={copyProjectorLink}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 font-semibold text-xs transition flex items-center gap-1.5"
            >
              {copiedProjector ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedProjector ? 'Copied Link' : 'Copy Projector URL'}
            </button>
            <button
              onClick={onOpenProjector}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-amber-400 font-semibold text-xs transition flex items-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Projector Mode
            </button>
            <button
              onClick={() => setShowFinishModal(true)}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition flex items-center gap-1.5"
            >
              <Flag className="w-3.5 h-3.5" />
              Finish & Show Podium
            </button>
          </div>
        </div>

        {/* Jeopardy Grid Board */}
        <div className="overflow-x-auto pb-4">
          <div
            className="grid gap-4 min-w-[720px]"
            style={{
              gridTemplateColumns: `repeat(${Math.max(session.categories.length, 1)}, minmax(160px, 1fr))`,
            }}
          >
            {session.categories.map((cat) => (
              <div key={cat.id} className="flex flex-col gap-3">
                {/* Category Header */}
                <div className="h-24 p-3 rounded-2xl bg-blue-900/90 border border-blue-700/50 flex items-center justify-center text-center shadow-lg">
                  <span className="text-xs sm:text-sm font-black text-amber-300 tracking-wider uppercase">
                    {cat.categoryName}
                  </span>
                </div>

                {/* Questions */}
                <div className="flex flex-col gap-3">
                  {cat.questions.map((q, qIdx) => (
                    <button
                      key={q.id}
                      onClick={() => !q.answered && onSelectQuestion(cat.categoryName, cat.id, q, qIdx)}
                      disabled={q.answered}
                      className={`h-20 rounded-2xl font-black text-2xl tabular-nums transition flex items-center justify-center shadow-lg ${
                        q.answered
                          ? 'bg-slate-900/40 text-slate-700 border border-slate-900 cursor-not-allowed'
                          : 'bg-blue-600 hover:bg-blue-500 text-amber-300 border border-blue-500 cursor-pointer hover:scale-[1.02] shadow-blue-600/25'
                      }`}
                    >
                      {q.answered ? '—' : formatPeso(q.value)}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Player Scoreboard Below the Game */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-300 text-xs font-bold uppercase tracking-wider">
              <Trophy className="w-4 h-4 text-amber-400" />
              Live Player Scoreboard ({session.players.length})
            </div>
            <span className="text-xs text-slate-500">All amounts in Philippine Peso (₱)</span>
          </div>

          {sortedPlayers.length === 0 ? (
            <p className="text-xs text-slate-500 py-2">
              No players connected yet — share Game PIN <span className="text-amber-400 font-mono font-bold">{session.pin}</span> so players appear here live.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {sortedPlayers.map((p, idx) => {
                const isLeader = idx === 0 && p.score === topScore && p.score > 0;
                return (
                  <div
                    key={p.id}
                    className={`px-4 py-3 rounded-xl border flex flex-col justify-between gap-1.5 transition ${
                      isLeader
                        ? 'bg-amber-500/10 border-amber-400/60'
                        : 'bg-slate-950 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            p.connected ? 'bg-emerald-500' : 'bg-slate-600'
                          }`}
                        />
                        <span className="text-xs font-bold text-white truncate">{p.name}</span>
                      </div>
                      {isLeader && <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                    </div>
                    <span
                      className={`text-base font-mono font-black tabular-nums ${
                        p.score >= 0 ? 'text-amber-400' : 'text-red-400'
                      }`}
                    >
                      {formatPeso(p.score)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Finish & Show Podium Modal with Fully Close Active Session Toggle */}
      {showFinishModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-800 p-7 shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-black text-white flex items-center gap-2">
                <Flag className="w-5 h-5 text-emerald-400" />
                Finish Game & Show Podium
              </h3>
              <button onClick={() => setShowFinishModal(false)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              This will display the Top 3 Winners Podium and save the final standings to Game History.
            </p>

            <label className="flex items-start justify-between gap-4 p-4 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer hover:border-amber-500/40 transition">
              <div className="space-y-0.5">
                <span className="text-sm font-semibold text-white block">
                  Fully Close Active Session
                </span>
                <span className="text-xs text-slate-400 block">
                  {closeSessionOnFinish
                    ? 'Disconnects all players, clears the active PIN, and removes Active Session immediately.'
                    : 'Keeps the PIN open briefly so players can view their final rank on their phones.'}
                </span>
              </div>
              <input
                type="checkbox"
                checked={closeSessionOnFinish}
                onChange={(e) => setCloseSessionOnFinish(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-slate-700 bg-slate-900 text-amber-500 focus:ring-0"
              />
            </label>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowFinishModal(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowFinishModal(false);
                  onEndGame(closeSessionOnFinish);
                }}
                className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition"
              >
                Show Podium
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
