import React, { useState } from 'react';
import { Zap, Clock, Check, X, Repeat, Eye, EyeOff, Tv } from 'lucide-react';
import { GameSession, formatPeso } from '../types';

interface QuestionModalProps {
  session: GameSession;
  onActivateBuzzer: () => void;
  onAwardPoints: (playerId: string, points: number) => void;
  onDeductPoints: (playerId: string, points: number) => void;
  onRevealAnswer: (show: boolean) => void;
  onCloseQuestion: () => void;
}

export const QuestionModal: React.FC<QuestionModalProps> = ({
  session,
  onActivateBuzzer,
  onAwardPoints,
  onDeductPoints,
  onRevealAnswer,
  onCloseQuestion,
}) => {
  const [hostPeekHidden, setHostPeekHidden] = useState(false);
  const currentQ = session.currentQuestion;
  if (!currentQ) return null;

  const showAnswerOnProjector = Boolean(currentQ.revealedAnswer);
  const buzzedPlayer = session.players.find((p) => p.id === session.buzzedPlayerId);
  const maxSteals = session.settings?.maxStealAttempts ?? 2;
  const usedSteals = currentQ.stealAttemptsUsed ?? 0;
  const stealsRemainingLabel =
    maxSteals === 0
      ? 'Steals Disabled'
      : maxSteals === -1
      ? 'Unlimited Steals'
      : `Steals: ${usedSteals}/${maxSteals}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-6">
      <div className="w-full max-w-4xl rounded-3xl bg-blue-950 border-2 border-blue-600/50 p-8 shadow-2xl space-y-6 flex flex-col justify-between min-h-[550px] max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="px-4 py-1.5 rounded-xl bg-blue-600 text-amber-300 font-black text-sm tracking-widest uppercase">
              {currentQ.categoryName}
            </span>
            <span className="px-4 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-black text-sm font-mono tabular-nums">
              {formatPeso(currentQ.question.value)}
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-blue-900/70 border border-blue-700/60 text-blue-200 text-xs font-semibold flex items-center gap-1.5">
              <Repeat className="w-3.5 h-3.5 text-amber-400" />
              {stealsRemainingLabel}
            </span>
            {currentQ.question.isDailyDouble && (
              <span className="px-3 py-1 rounded-xl bg-purple-600 text-white font-bold text-xs uppercase animate-pulse">
                Daily Double
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-mono text-xs tabular-nums ${
                session.timerRunning && session.timer <= 5
                  ? 'bg-red-950 border-red-500 text-red-300 animate-pulse'
                  : 'bg-slate-900 border-slate-800 text-amber-400'
              }`}
            >
              <Clock className="w-4 h-4" />
              {session.timer}s ({session.timerType})
            </div>
            <button
              onClick={onCloseQuestion}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Question & Host Private Answer Key */}
        <div className="text-center space-y-5 my-auto">
          <h2 className="text-2xl sm:text-3xl font-black text-white leading-relaxed">
            {currentQ.question.questionText}
          </h2>

          {currentQ.question.options && currentQ.question.options.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl mx-auto">
              {currentQ.question.options.map((opt, idx) => (
                <div
                  key={idx}
                  className="px-4 py-3 rounded-xl bg-blue-900/60 border border-blue-700/50 text-sm font-semibold text-slate-100"
                >
                  {String.fromCharCode(65 + idx)}. {opt}
                </div>
              ))}
            </div>
          )}

          {/* Private Host Answer Key (always visible to host unless hidden locally, never sent to projector until revealed) */}
          <div className="max-w-2xl mx-auto p-4 rounded-2xl bg-slate-950/90 border border-emerald-500/30 text-left space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
                Host Answer Key · {showAnswerOnProjector ? 'Visible on Projector' : 'Hidden from Audience'}
              </span>
              <button
                onClick={() => setHostPeekHidden(!hostPeekHidden)}
                className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
              >
                {hostPeekHidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                {hostPeekHidden ? 'Show' : 'Hide'}
              </button>
            </div>
            {!hostPeekHidden && (
              <>
                <p className="text-lg font-black text-emerald-300">{currentQ.question.answer}</p>
                {currentQ.question.explanation && (
                  <p className="text-xs text-slate-400">{currentQ.question.explanation}</p>
                )}
              </>
            )}
          </div>
        </div>

        {/* Buzzer Control & Arbitration */}
        <div className="space-y-5 pt-5 border-t border-blue-900">
          {(session.buzzerState === 'waiting' || session.buzzerState === 'locked') && (
            <div className="flex justify-center">
              <button
                onClick={onActivateBuzzer}
                className="px-8 py-4 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-lg transition shadow-xl shadow-amber-500/25 flex items-center gap-2"
              >
                <Zap className="w-5 h-5 fill-current" />
                {session.buzzerState === 'locked' ? 'Re-Activate Buzzers (Steal)' : 'Activate Buzzers'}
              </button>
            </div>
          )}

          {session.buzzerState === 'active' && (
            <div className="text-center space-y-2">
              <p className="text-amber-400 font-bold text-sm animate-pulse">
                Buzzers are ACTIVE ({session.timerType === 'steal' ? 'Steal Opportunity' : 'Open'})! Waiting for players...
              </p>
            </div>
          )}

          {buzzedPlayer && (
            <div className="p-6 rounded-2xl bg-slate-900 border border-amber-500/50 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-amber-500 text-slate-950 font-black flex items-center justify-center">
                  <Zap className="w-6 h-6 fill-current" />
                </div>
                <div>
                  <p className="text-xs text-slate-400">First to Buzz:</p>
                  <p className="text-xl font-black text-white">{buzzedPlayer.name}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => onAwardPoints(buzzedPlayer.id, currentQ.question.value)}
                  className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition flex items-center gap-1.5 shadow-lg shadow-emerald-500/20 tabular-nums"
                >
                  <Check className="w-4 h-4" />
                  Correct (+{formatPeso(currentQ.question.value)})
                </button>
                <button
                  onClick={() => onDeductPoints(buzzedPlayer.id, currentQ.question.value)}
                  className="px-5 py-2.5 rounded-xl bg-red-500 hover:bg-red-400 text-white font-bold text-xs transition flex items-center gap-1.5 shadow-lg shadow-red-500/20 tabular-nums"
                >
                  <X className="w-4 h-4" />
                  Incorrect (-{formatPeso(currentQ.question.value)})
                </button>
              </div>
            </div>
          )}

          {/* Reveal on Projector / Close */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={() => onRevealAnswer(!showAnswerOnProjector)}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition flex items-center gap-2 ${
                showAnswerOnProjector
                  ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300'
                  : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800'
              }`}
            >
              <Tv className="w-4 h-4" />
              {showAnswerOnProjector ? 'Hide Answer on Projector' : 'Reveal Answer on Projector'}
            </button>

            <button
              onClick={onCloseQuestion}
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition"
            >
              Close Question & Return to Board
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
