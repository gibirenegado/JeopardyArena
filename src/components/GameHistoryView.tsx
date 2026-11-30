import React from 'react';
import { History, Trophy, FileSpreadsheet, FileText, ArrowLeft } from 'lucide-react';
import { GameHistoryRecord, formatPeso } from '../types';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';

interface GameHistoryViewProps {
  history: GameHistoryRecord[];
  onBack: () => void;
}

export const GameHistoryView: React.FC<GameHistoryViewProps> = ({ history, onBack }) => {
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
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 lg:p-10 space-y-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex items-center justify-between pb-6 border-b border-slate-800">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 transition"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-black text-white">Game History & Analytics</h1>
              <p className="text-xs text-slate-400">Review past game sessions, winners, and scores in Philippine Peso (₱).</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={exportExcel}
              className="px-4 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-semibold text-xs hover:bg-emerald-500/25 transition flex items-center gap-2"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Export Excel
            </button>
            <button
              onClick={exportPDF}
              className="px-4 py-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 font-semibold text-xs hover:bg-indigo-500/25 transition flex items-center gap-2"
            >
              <FileText className="w-4 h-4" />
              Export PDF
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
    </div>
  );
};
