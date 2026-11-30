import React, { useState } from 'react';
import { Plus, Sparkles, Play, Edit3, Copy, Trash2, Trophy, Users, BookOpen, Loader2, Lock, KeyRound, X } from 'lucide-react';
import { Game, ADMIN_OVERRIDE_PIN } from '../types';

interface HostDashboardProps {
  games: Game[];
  setGames: React.Dispatch<React.SetStateAction<Game[]>>;
  setCurrentView: (view: string) => void;
  onSelectGameToEdit: (game: Game) => void;
  onLaunchGame: (game: Game) => void;
  onOpenAIGenerator: () => void;
  launchingGameId?: string | null;
  launchError?: string | null;
}

type PinAction = 'edit' | 'delete' | 'removePin';

export const HostDashboard: React.FC<HostDashboardProps> = ({
  games,
  setGames,
  onSelectGameToEdit,
  onLaunchGame,
  onOpenAIGenerator,
  launchingGameId,
  launchError,
}) => {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [pinModal, setPinModal] = useState<{ game: Game; action: PinAction } | null>(null);
  const [pinEntry, setPinEntry] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);

  const handleDuplicate = (game: Game) => {
    const duplicated: Game = {
      ...game,
      id: 'game-' + Date.now(),
      title: `${game.title} (Copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setGames([duplicated, ...games]);
  };

  const handleDelete = (id: string) => {
    setGames(games.filter((g) => g.id !== id));
    setConfirmDeleteId(null);
  };

  const openPinPrompt = (game: Game, action: PinAction) => {
    setPinModal({ game, action });
    setPinEntry('');
    setPinError(null);
  };

  const handleRequestEdit = (game: Game) => {
    if (game.pinCode) {
      openPinPrompt(game, 'edit');
    } else {
      onSelectGameToEdit(game);
    }
  };

  const handleRequestDelete = (game: Game) => {
    if (game.pinCode) {
      openPinPrompt(game, 'delete');
    } else {
      setConfirmDeleteId(game.id);
    }
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinModal) return;

    const { game, action } = pinModal;
    const isValid = pinEntry === game.pinCode || pinEntry === ADMIN_OVERRIDE_PIN;

    if (!isValid) {
      setPinError('Incorrect pincode. Enter the original 4-digit pincode or admin pincode.');
      return;
    }

    setPinModal(null);
    setPinEntry('');
    setPinError(null);

    if (action === 'edit') {
      onSelectGameToEdit(game);
    } else if (action === 'delete') {
      setGames((prev) => prev.filter((g) => g.id !== game.id));
    } else if (action === 'removePin') {
      setGames((prev) =>
        prev.map((g) =>
          g.id === game.id ? { ...g, pinCode: undefined, updatedAt: new Date().toISOString() } : g
        )
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-10">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header Banner */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <h1 className="text-3xl font-black text-white tracking-tight">Host Dashboard</h1>
            <p className="text-sm text-slate-400">Manage your saved Jeopardy games, host live sessions, and create new trivia boards.</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={onOpenAIGenerator}
              className="px-4 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 font-semibold text-xs hover:bg-amber-500/25 transition flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-4 h-4" />
              AI Generate Game
            </button>
            <button
              onClick={() => {
                const newGame: Game = {
                  id: 'game-' + Date.now(),
                  title: 'New Jeopardy Game',
                  description: 'Custom trivia game',
                  categories: [],
                  createdAt: new Date().toISOString(),
                  updatedAt: new Date().toISOString(),
                };
                onSelectGameToEdit(newGame);
              }}
              className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition flex items-center gap-2 shadow-lg shadow-amber-500/20 whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              Create Custom Game
            </button>
          </div>
        </div>

        {/* Stats Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-black text-white tabular-nums">{games.length}</p>
              <p className="text-xs text-slate-400">Saved Game Templates</p>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-black text-white">Ready</p>
              <p className="text-xs text-slate-400">Multiplayer Session System</p>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-black text-white">Active</p>
              <p className="text-xs text-slate-400">Gemini AI Integration</p>
            </div>
          </div>
        </div>

        {/* Game Library Section */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-white">Saved Games Library</h2>

          {launchError && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs">
              {launchError}
            </div>
          )}

          {games.length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <p className="text-slate-400 text-sm">No saved games found. Create one manually or use AI to generate your first Jeopardy board.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {games.map((game) => (
                <div key={game.id} className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 flex flex-col justify-between hover:border-amber-500/50 transition">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-lg font-bold text-white line-clamp-1">{game.title}</h3>
                      {game.pinCode && (
                        <button
                          type="button"
                          onClick={() => openPinPrompt(game, 'removePin')}
                          title="PIN Protected — click to remove pincode"
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[10px] font-bold shrink-0 hover:bg-amber-500/20 transition"
                        >
                          <Lock className="w-3 h-3" />
                          PIN
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 line-clamp-2">{game.description}</p>
                    <div className="flex items-center gap-2 pt-2 text-[11px] text-slate-500 tabular-nums">
                      <span>{game.categories.length} Categories</span>
                      <span>·</span>
                      <span>{game.categories.reduce((acc, c) => acc + c.questions.length, 0)} Questions</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-800">
                    <button
                      onClick={() => onLaunchGame(game)}
                      disabled={Boolean(launchingGameId)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition flex items-center gap-1.5 shadow-md shadow-emerald-500/20 disabled:opacity-60"
                    >
                      {launchingGameId === game.id ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          Starting...
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 fill-current" />
                          Host Live
                        </>
                      )}
                    </button>

                    <div className="flex items-center gap-1">
                      {confirmDeleteId === game.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleDelete(game.id)}
                            className="px-2.5 py-1 rounded-lg bg-red-500 hover:bg-red-400 text-white text-xs font-bold transition"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs transition"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <>
                          {game.pinCode && (
                            <button
                              onClick={() => openPinPrompt(game, 'removePin')}
                              title="Remove Pincode"
                              className="p-2 rounded-lg bg-slate-800 hover:bg-amber-500/20 text-amber-400 transition"
                            >
                              <KeyRound className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            onClick={() => handleRequestEdit(game)}
                            title="Edit Game"
                            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDuplicate(game)}
                            title="Duplicate"
                            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleRequestDelete(game)}
                            title="Delete"
                            className="p-2 rounded-lg bg-slate-800 hover:bg-red-500/20 text-slate-300 hover:text-red-400 transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 4-Digit Pincode Verification Modal */}
      {pinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl bg-slate-900 border border-slate-800 p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Lock className="w-5 h-5 text-amber-400" />
                <h3 className="text-lg font-bold text-white">
                  {pinModal.action === 'edit'
                    ? 'Unlock to Edit'
                    : pinModal.action === 'delete'
                    ? 'Unlock to Delete'
                    : 'Remove Pincode'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPinModal(null)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              {pinModal.action === 'removePin'
                ? `Retype the original 4-digit pincode (or enter admin pincode) to remove the lock from "${pinModal.game.title}".`
                : `Enter the 4-digit pincode for "${pinModal.game.title}" (or admin pincode) to ${pinModal.action} this game.`}
            </p>

            {pinError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs">
                {pinError}
              </div>
            )}

            <form onSubmit={handlePinSubmit} className="space-y-4">
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                autoFocus
                value={pinEntry}
                onChange={(e) => {
                  setPinEntry(e.target.value.replace(/\D/g, '').slice(0, 4));
                  setPinError(null);
                }}
                placeholder="••••"
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-center text-2xl font-mono tracking-[0.5em] text-white focus:outline-none focus:border-amber-500"
              />

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPinModal(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={pinEntry.length !== 4}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition disabled:opacity-40 ${
                    pinModal.action === 'delete'
                      ? 'bg-red-500 hover:bg-red-400 text-white'
                      : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                  }`}
                >
                  {pinModal.action === 'edit'
                    ? 'Unlock & Edit'
                    : pinModal.action === 'delete'
                    ? 'Unlock & Delete'
                    : 'Remove Pincode'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
