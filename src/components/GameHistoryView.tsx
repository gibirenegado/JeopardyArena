import React, { useState } from 'react';
import { History, Trophy, FileSpreadsheet, FileText, ArrowLeft, Trash2, Lock, X } from 'lucide-react';
import { GameHistoryRecord, formatPeso, ADMIN_OVERRIDE_PIN } from '../types';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';

interface GameHistoryViewProps {
  history: GameHistoryRecord[];
  onBack: () => void;
  onResetHistory: () => void;
}

export const GameHistoryView: React.FC<GameHistoryViewProps> = ({ history, onBack, onResetHistory }) => {
  const [showResetPinModal, setShowResetPinModal] = useState(false);
  const [resetPinEntry, setResetPinEntry] = useState('');
  const [resetPinError, setResetPinError] = useState<string | null>(null);

  const handleOpenResetModal = () => {
    setResetPinEntry('');
    setResetPinError(null);
    setShowResetPinModal(true);
  };

  const handleConfirmResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (resetPinEntry !== ADMIN_OVERRIDE_PIN) {
      setResetPinError('Incorrect admin pincode. Please try again.');
      return;
    }
    onResetHistory();
    setShowResetPinModal(false);
    setResetPinEntry('');
    setResetPinError(null);
  };

  const exportExcel = () => {
    const rows = history.map((rec) => ({
      Game: rec.gameTitle,
      Date: rec.datePlayed,
      Winner: rec.winnerName,
      Players: rec.playersCount,
      Scores: rec.finalScores.map((s) => `${s.name}: ${formatPeso(s.score)}`).join(', '),
      DurationMins: rec.durationMinutes,
    }));
    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Game History');
    XLSX.writeFile(workbook, 'jeopardy_arena_history.xlsx');
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('Jeopardy Arena — Game History & Results', 14, 20);

    let y = 32;
    history.forEach((rec, idx) => {
      doc.setFontSize(12);
      doc.text(`${idx + 1}. ${rec.gameTitle} (${rec.datePlayed})`, 14, y);
      doc.setFontSize(10);
      doc.text(`Winner: ${rec.winnerName} | Players: ${rec.playersCount}`, 14, y + 6);
      const scoresLine = rec.finalScores.map((s) => `${s.name}: PHP ${s.score}`).join(' | ');
      if (scoresLine) {
        doc.text(scoresLine.slice(0, 95), 14, y + 12);
      }
      y += 22;
    });

    doc.save('jeopardy_arena_history.pdf');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-10 space-y-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 transition shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-black text-white">Game History & Analytics</h1>
              <p className="text-xs text-slate-400">Review past game sessions, winners, and scores in Philippine Peso (₱).</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <button
              onClick={exportExcel}
              disabled={history.length === 0}
              className="px-4 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-semibold text-xs hover:bg-emerald-500/25 transition flex items-center gap-2 disabled:opacity-40"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Export Excel
            </button>
            <button
              onClick={exportPDF}
              disabled={history.length === 0}
              className="px-4 py-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 font-semibold text-xs hover:bg-indigo-500/25 transition flex items-center gap-2 disabled:opacity-40"
            >
              <FileText className="w-4 h-4" />
              Export PDF
            </button>
            <button
              onClick={handleOpenResetModal}
              disabled={history.length === 0}
              className="px-4 py-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 font-semibold text-xs hover:bg-red-500/20 transition flex items-center gap-2 disabled:opacity-40"
            >
              <Trash2 className="w-4 h-4" />
              Reset History
            </button>
          </div>
        </div>

        {history.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <History className="w-12 h-12 text-slate-600 mx-auto" />
            <p className="text-slate-400 text-sm">No completed games in history yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {history.map((rec) => (
              <div key={rec.id} className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-white">{rec.gameTitle}</h3>
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span>Played: {rec.datePlayed}</span>
                    <span>·</span>
                    <span>{rec.playersCount} Players</span>
                    <span>·</span>
                    <span>{rec.durationMinutes} mins</span>
                  </div>
                  {rec.finalScores.length > 0 && (
                    <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-slate-300 tabular-nums">
                      {rec.finalScores.slice(0, 5).map((s, i) => (
                        <span key={i}>
                          {s.name}: <strong className="text-amber-400 font-mono">{formatPeso(s.score)}</strong>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-4 px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 shrink-0">
                  <Trophy className="w-5 h-5 text-amber-400" />
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">Winner</p>
                    <p className="text-sm font-black text-white">{rec.winnerName}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Admin Pincode Verification Modal for Reset History */}
      {showResetPinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl bg-slate-900 border border-slate-800 p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Lock className="w-5 h-5 text-red-400" />
                <h3 className="text-lg font-bold text-white">Reset Game History</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowResetPinModal(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Enter the 4-digit admin pincode to permanently clear all game history records.
            </p>

            {resetPinError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs">
                {resetPinError}
              </div>
            )}

            <form onSubmit={handleConfirmResetSubmit} className="space-y-4">
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                autoFocus
                value={resetPinEntry}
                onChange={(e) => {
                  setResetPinEntry(e.target.value.replace(/\D/g, '').slice(0, 4));
                  setResetPinError(null);
                }}
                placeholder="••••"
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-center text-2xl font-mono tracking-[0.5em] text-white focus:outline-none focus:border-red-500"
              />

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowResetPinModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resetPinEntry.length !== 4}
                  className="px-4 py-2 rounded-xl bg-red-500 hover:bg-red-400 text-white text-xs font-bold transition disabled:opacity-40"
                >
                  Confirm Reset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
