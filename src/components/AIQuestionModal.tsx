import React, { useState, useRef } from 'react';
import { Sparkles, Loader2, Minus, Maximize2, X, CheckCircle2 } from 'lucide-react';
import { Game } from '../types';
import { getApiUrl } from '../utils/api';

interface AIQuestionModalProps {
  onClose: () => void;
  onGameGenerated: (game: Game) => void;
}

export const AIQuestionModal: React.FC<AIQuestionModalProps> = ({ onClose, onGameGenerated }) => {
  const [topic, setTopic] = useState('');
  const [numCategories, setNumCategories] = useState(4);
  const [questionsPerCategory] = useState(5);
  const [difficulty, setDifficulty] = useState('Medium');
  const [answerInQuestionFormat, setAnswerInQuestionFormat] = useState(true);
  const [loading, setLoading] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [completedTitle, setCompletedTitle] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const minimizedRef = useRef(minimized);
  minimizedRef.current = minimized;

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setLoading(true);
    setError(null);
    setCompletedTitle(null);

    try {
      const res = await fetch(getApiUrl('/api/ai/generate-questions'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          numCategories,
          questionsPerCategory,
          difficulty,
          answerInQuestionFormat,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate questions');
      }

      const newGame: Game = {
        id: 'game-' + Date.now(),
        title: data.gameTitle || topic,
        description: data.gameDescription || `AI generated Jeopardy game about ${topic}`,
        categories: (data.categories || []).map((cat: any, cIdx: number) => ({
          id: `cat-${cIdx}-${Date.now()}`,
          categoryName: cat.categoryName,
          questions: (cat.questions || []).map((q: any, qIdx: number) => ({
            id: `q-${cIdx}-${qIdx}-${Date.now()}`,
            value: q.value || (qIdx + 1) * 200,
            questionText: q.questionText,
            answer: q.answer,
            explanation: q.explanation || '',
            type: q.type || 'Identification',
            options: q.options || [],
            isDailyDouble: !!q.isDailyDouble,
          })),
        })),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      onGameGenerated(newGame);
      if (minimizedRef.current) {
        setCompletedTitle(newGame.title);
      } else {
        onClose();
      }
    } catch (err: any) {
      setError(err.message || 'Error generating questions');
      setMinimized(false);
    } finally {
      setLoading(false);
    }
  };

  if (minimized) {
    return (
      <div className="fixed bottom-4 right-4 z-50 w-80 max-w-[calc(100vw-2rem)] rounded-2xl bg-slate-900 border border-amber-500/40 shadow-2xl p-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0">
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : completedTitle ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-white truncate">
              {loading
                ? 'Generating AI Questions...'
                : completedTitle
                ? 'AI Board Ready!'
                : 'AI Question Generator'}
            </p>
            <p className="text-[11px] text-slate-400 truncate">
              {completedTitle || (topic.trim() ? `Topic: ${topic}` : 'Minimized')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => {
              setCompletedTitle(null);
              setMinimized(false);
            }}
            title="Restore"
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 transition"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            title="Close"
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-800 p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            AI Question Generator
          </h3>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setMinimized(true)}
              title="Minimize"
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              title="Close"
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleGenerate} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Topic or Subject</label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Philippine History, World Geography, Science"
              required
              className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Categories</label>
              <select
                value={numCategories}
                onChange={(e) => setNumCategories(parseInt(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm"
              >
                <option value={3}>3 Categories</option>
                <option value={4}>4 Categories</option>
                <option value={5}>5 Categories</option>
                <option value={6}>6 Categories</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm"
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
          </div>

          {/* Toggle: Question-Format Answers */}
          <label className="flex items-start justify-between gap-4 p-4 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer hover:border-amber-500/40 transition">
            <div className="space-y-0.5">
              <span className="text-sm font-semibold text-white block">
                Answers in Question Format
              </span>
              <span className="text-xs text-slate-400 block">
                {answerInQuestionFormat
                  ? 'Classic Jeopardy style: clues are statements and answers start with "What is..." or "Who is..."'
                  : 'Standard trivia style: prompts are direct questions and answers are plain facts.'}
              </span>
            </div>
            <input
              type="checkbox"
              checked={answerInQuestionFormat}
              onChange={(e) => setAnswerInQuestionFormat(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-slate-700 bg-slate-900 text-amber-500 focus:ring-0"
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating Jeopardy Board with AI...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Generate Jeopardy Game
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
