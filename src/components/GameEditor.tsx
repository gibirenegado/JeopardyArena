import React, { useState } from 'react';
import { Plus, Trash2, ArrowLeft, Save, Star, Clock, Repeat, Lock, Unlock, ShieldCheck } from 'lucide-react';
import { Game, Category, Question, GameSettings, DEFAULT_GAME_SETTINGS, ADMIN_OVERRIDE_PIN } from '../types';

interface GameEditorProps {
  game: Game;
  onSave: (updatedGame: Game) => void;
  onCancel: () => void;
}

const TIMER_PRESETS = [5, 10, 15, 20, 30, 45, 60];

export const GameEditor: React.FC<GameEditorProps> = ({ game, onSave, onCancel }) => {
  const [title, setTitle] = useState(game.title);
  const [description, setDescription] = useState(game.description);
  const [categories, setCategories] = useState<Category[]>(game.categories);
  const [settings, setSettings] = useState<GameSettings>({
    ...DEFAULT_GAME_SETTINGS,
    ...(game.settings || {}),
  });
  const [activeSavedPin, setActiveSavedPin] = useState(game.pinCode || '');
  const [pinInput, setPinInput] = useState('');
  const [showRemovePinForm, setShowRemovePinForm] = useState(false);
  const [removePinInput, setRemovePinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [pinStatusMessage, setPinStatusMessage] = useState<string | null>(null);

  const handleAddCategory = () => {
    const newCat: Category = {
      id: 'cat-' + Date.now(),
      categoryName: 'NEW CATEGORY',
      questions: [
        { id: 'q-' + Date.now() + '-1', value: 200, questionText: '', answer: '', explanation: '', type: 'Identification', options: [], isDailyDouble: false },
        { id: 'q-' + Date.now() + '-2', value: 400, questionText: '', answer: '', explanation: '', type: 'Identification', options: [], isDailyDouble: false },
        { id: 'q-' + Date.now() + '-3', value: 600, questionText: '', answer: '', explanation: '', type: 'Identification', options: [], isDailyDouble: false },
        { id: 'q-' + Date.now() + '-4', value: 800, questionText: '', answer: '', explanation: '', type: 'Identification', options: [], isDailyDouble: false },
        { id: 'q-' + Date.now() + '-5', value: 1000, questionText: '', answer: '', explanation: '', type: 'Identification', options: [], isDailyDouble: false },
      ],
    };
    setCategories([...categories, newCat]);
  };

  const handleUpdateCategoryName = (catId: string, name: string) => {
    setCategories(categories.map((c) => (c.id === catId ? { ...c, categoryName: name } : c)));
  };

  const handleDeleteCategory = (catId: string) => {
    setCategories(categories.filter((c) => c.id !== catId));
  };

  const handleUpdateQuestion = (catId: string, qId: string, field: keyof Question, value: any) => {
    setCategories(
      categories.map((c) => {
        if (c.id !== catId) return c;
        return {
          ...c,
          questions: c.questions.map((q) => (q.id === qId ? { ...q, [field]: value } : q)),
        };
      })
    );
  };

  const handleVerifyRemovePin = () => {
    setPinError(null);
    if (removePinInput === activeSavedPin || removePinInput === ADMIN_OVERRIDE_PIN) {
      setActiveSavedPin('');
      setPinInput('');
      setRemovePinInput('');
      setShowRemovePinForm(false);
      setPinStatusMessage('Pincode removed. Click "Save Game" to apply.');
    } else {
      setPinError('Incorrect pincode. Enter the original 4-digit pincode or admin pincode.');
    }
  };

  const handleSaveGame = () => {
    setPinError(null);
    let finalPin: string | undefined = activeSavedPin || undefined;

    if (!activeSavedPin) {
      const cleaned = pinInput.trim();
      if (cleaned.length > 0 && !/^\d{4}$/.test(cleaned)) {
        setPinError('Pincode must be exactly 4 digits (or leave it blank for no lock).');
        return;
      }
      finalPin = cleaned.length === 4 ? cleaned : undefined;
    }

    const updated: Game = {
      ...game,
      title,
      description,
      categories,
      settings,
      pinCode: finalPin,
      updatedAt: new Date().toISOString(),
    };
    onSave(updated);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 lg:p-10 space-y-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Top Bar */}
        <div className="flex items-center justify-between pb-6 border-b border-slate-800">
          <div className="flex items-center gap-4">
            <button
              onClick={onCancel}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 transition"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-2xl font-black text-white">Game Editor</h1>
          </div>

          <button
            onClick={handleSaveGame}
            className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition flex items-center gap-2 shadow-lg shadow-amber-500/20"
          >
            <Save className="w-4 h-4" />
            Save Game
          </button>
        </div>

        {pinError && (
          <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs">
            {pinError}
          </div>
        )}

        {/* General Info */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <h2 className="text-lg font-bold text-white">Game Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Game Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Description</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>
        </div>

        {/* Timer & Stealing Settings */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-5">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-white">Timers & Steal Rules</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Question Buzzer Timer (sec)
              </label>
              <select
                value={settings.questionTimerSeconds}
                onChange={(e) =>
                  setSettings({ ...settings, questionTimerSeconds: parseInt(e.target.value, 10) })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-amber-500"
              >
                {TIMER_PRESETS.map((sec) => (
                  <option key={sec} value={sec}>
                    {sec} seconds
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Player Answering Timer (sec)
              </label>
              <select
                value={settings.answeringTimerSeconds}
                onChange={(e) =>
                  setSettings({ ...settings, answeringTimerSeconds: parseInt(e.target.value, 10) })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-amber-500"
              >
                {TIMER_PRESETS.map((sec) => (
                  <option key={sec} value={sec}>
                    {sec} seconds
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Steal Window Timer (sec)
              </label>
              <select
                value={settings.stealTimerSeconds}
                onChange={(e) =>
                  setSettings({ ...settings, stealTimerSeconds: parseInt(e.target.value, 10) })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-amber-500"
              >
                {TIMER_PRESETS.map((sec) => (
                  <option key={sec} value={sec}>
                    {sec} seconds
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5 flex items-center gap-1.5">
                <Repeat className="w-3.5 h-3.5 text-amber-400" />
                Max Steals Per Question
              </label>
              <select
                value={settings.maxStealAttempts}
                onChange={(e) =>
                  setSettings({ ...settings, maxStealAttempts: parseInt(e.target.value, 10) })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-amber-500"
              >
                <option value={0}>0 (Stealing Disabled)</option>
                <option value={1}>1 Steal Attempt</option>
                <option value={2}>2 Steal Attempts</option>
                <option value={3}>3 Steal Attempts</option>
                <option value={4}>4 Steal Attempts</option>
                <option value={5}>5 Steal Attempts</option>
                <option value={-1}>Unlimited Steals</option>
              </select>
            </div>
          </div>
        </div>

        {/* 4-Digit Pincode Protection */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {activeSavedPin ? (
                <Lock className="w-5 h-5 text-amber-400" />
              ) : (
                <ShieldCheck className="w-5 h-5 text-amber-400" />
              )}
              <div>
                <h2 className="text-lg font-bold text-white">Game Lock (4-Digit Pincode)</h2>
                <p className="text-xs text-slate-400">
                  Protect this custom game so others cannot easily edit or delete it.
                </p>
              </div>
            </div>
          </div>

          {pinError && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs">
              {pinError}
            </div>
          )}

          {pinStatusMessage && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs">
              {pinStatusMessage}
            </div>
          )}

          {activeSavedPin ? (
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm text-amber-300 font-semibold">
                  <Lock className="w-4 h-4" />
                  This game is protected by a 4-digit pincode.
                </div>
                {!showRemovePinForm && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowRemovePinForm(true);
                      setPinError(null);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 text-xs font-semibold transition flex items-center gap-1.5"
                  >
                    <Unlock className="w-3.5 h-3.5" />
                    Remove Pincode
                  </button>
                )}
              </div>

              {showRemovePinForm && (
                <div className="pt-2 border-t border-slate-800 space-y-2.5">
                  <label className="block text-xs text-slate-400">
                    Retype the original 4-digit pincode (or enter admin pincode) to remove protection:
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={removePinInput}
                      onChange={(e) => {
                        setRemovePinInput(e.target.value.replace(/\D/g, '').slice(0, 4));
                        setPinError(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleVerifyRemovePin();
                        }
                      }}
                      placeholder="4-digit PIN"
                      className="w-40 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm font-mono tracking-widest focus:outline-none focus:border-amber-500"
                    />
                    <button
                      type="button"
                      onClick={handleVerifyRemovePin}
                      className="px-4 py-2 rounded-xl bg-red-500 hover:bg-red-400 text-white text-xs font-bold transition"
                    >
                      Confirm Remove
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowRemovePinForm(false);
                        setRemovePinInput('');
                        setPinError(null);
                      }}
                      className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="max-w-sm">
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Set 4-Digit Pincode (Optional)
              </label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4));
                  setPinError(null);
                }}
                placeholder="Enter 4 digits (e.g. 1234)"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm font-mono tracking-widest focus:outline-none focus:border-amber-500"
              />
              <p className="text-[11px] text-slate-500 mt-1.5">
                Leave blank for no lock. Once set, editing, deleting, or removing this lock requires the 4-digit pincode.
              </p>
            </div>
          )}
        </div>

        {/* Categories & Questions */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">Categories & Questions</h2>
            <button
              onClick={handleAddCategory}
              className="px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 font-semibold text-xs hover:bg-amber-500/20 transition flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Add Category
            </button>
          </div>

          {categories.map((cat, cIdx) => (
            <div key={cat.id} className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-6">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div className="flex items-center gap-3 flex-1">
                  <span className="text-xs font-mono text-slate-500">#{cIdx + 1}</span>
                  <input
                    type="text"
                    value={cat.categoryName}
                    onChange={(e) => handleUpdateCategoryName(cat.id, e.target.value.toUpperCase())}
                    className="flex-1 px-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold text-sm tracking-wider uppercase focus:outline-none focus:border-amber-500"
                  />
                </div>
                <button
                  onClick={() => handleDeleteCategory(cat.id)}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                {cat.questions.map((q) => (
                  <div key={q.id} className="p-4 rounded-xl bg-slate-950 border border-slate-800/80 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-400 font-mono text-xs font-bold">
                          <span>₱</span>
                          <input
                            type="number"
                            step={100}
                            min={0}
                            value={q.value}
                            onChange={(e) =>
                              handleUpdateQuestion(cat.id, q.id, 'value', Math.max(0, parseInt(e.target.value, 10) || 0))
                            }
                            className="w-16 bg-transparent text-amber-400 font-mono font-bold focus:outline-none tabular-nums"
                          />
                        </div>
                        <label className="flex items-center gap-1.5 text-xs text-amber-300 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={q.isDailyDouble}
                            onChange={(e) => handleUpdateQuestion(cat.id, q.id, 'isDailyDouble', e.target.checked)}
                            className="rounded border-slate-700 bg-slate-900 text-amber-500 focus:ring-0"
                          />
                          <Star className="w-3.5 h-3.5 fill-current" />
                          Daily Double
                        </label>
                      </div>

                      <select
                        value={q.type}
                        onChange={(e) => handleUpdateQuestion(cat.id, q.id, 'type', e.target.value)}
                        className="px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 text-xs"
                      >
                        <option value="Identification">Identification</option>
                        <option value="Multiple Choice">Multiple Choice</option>
                        <option value="True/False">True / False</option>
                        <option value="Fill in the Blank">Fill in the Blank</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-medium text-slate-400 mb-1">Question / Clue</label>
                        <textarea
                          rows={2}
                          value={q.questionText}
                          onChange={(e) => handleUpdateQuestion(cat.id, q.id, 'questionText', e.target.value)}
                          placeholder="e.g. This planet is known as the Red Planet."
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-amber-500"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-medium text-slate-400 mb-1">Correct Answer</label>
                        <textarea
                          rows={2}
                          value={q.answer}
                          onChange={(e) => handleUpdateQuestion(cat.id, q.id, 'answer', e.target.value)}
                          placeholder="e.g. What is Mars?"
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
