import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, RotateCcw, X, QrCode, Zap, Clock, Trophy, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { soundManager } from '../utils/soundEffects';

interface IntroVideoModalProps {
  onClose?: () => void;
  isProjector?: boolean;
  gameTitle?: string;
}

interface SceneInfo {
  id: number;
  durationSec: number;
  badge: string;
  title: string;
  subtitle: string;
  narration: string;
}

const SCENES: SceneInfo[] = [
  {
    id: 0,
    durationSec: 8.5,
    badge: 'Welcome',
    title: 'Welcome to Jeopardy Arena!',
    subtitle: 'Get ready for fast-paced trivia, real-time wireless buzzers, and a chance to Claim Victory.',
    narration: 'Welcome to Jeopardy Arena! Get ready for fast-paced trivia, real-time wireless buzzers, and a chance to claim victory.',
  },
  {
    id: 1,
    durationSec: 7.5,
    badge: 'Step 1 · Join',
    title: 'Scan the QR Code or Enter the 6-Digit PIN',
    subtitle: 'No app download or account needed. Enter your display name on your phone to join.',
    narration: 'Step 1: Scan the QR code or enter the 6-digit PIN on your phone to join the game.',
  },
  {
    id: 2,
    durationSec: 8.5,
    badge: 'Step 2 · Buzz In',
    title: 'Watch the Screen & Tap BUZZ!',
    subtitle: 'When the host activates the buzzers, tap BUZZ! as fast as you can — first tap wins the floor.',
    narration: 'Step 2: When the buzzer activates, tap BUZZ as fast as you can. The first player to buzz gets to answer.',
  },
  {
    id: 3,
    durationSec: 8,
    badge: 'Step 3 · Answer & Steal',
    title: 'Beat the Timer — or Steal the Points!',
    subtitle: 'Answer before time runs out. Missed answers open a Steal window for other players!',
    narration: 'Step 3: Beat the answering timer! If a player misses, other players can buzz in to steal the points.',
  },
  {
    id: 4,
    durationSec: 8.5,
    badge: 'Step 4 · Win',
    title: 'Climb the Live Scoreboard & Reach the Podium!',
    subtitle: 'Every correct answer earns you a step closer to victory. Top 3 players take the podium!',
    narration: 'Step 4: Every correct answer earns you a step closer to victory! Claim your spot on the winners podium!',
  },
];

const TOTAL_SECONDS = SCENES.reduce((sum, s) => sum + s.durationSec, 0);

function getSceneStartTime(sceneIndex: number): number {
  let acc = 0;
  for (let i = 0; i < sceneIndex; i++) {
    acc += SCENES[i].durationSec;
  }
  return acc;
}

function selectFemaleEnglishVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  const femaleKeywords = [
    'female', 'samantha', 'victoria', 'karen', 'moira', 'tessa', 'fiona',
    'zira', 'hazel', 'susan', 'aria', 'jenny', 'ava', 'allison', 'serena',
    'kate', 'libby', 'sonia', 'natasha', 'claire', 'ellen', 'joanna', 'salli',
    'google us english', 'google uk english female',
  ];
  const englishVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  return (
    englishVoices.find((v) => femaleKeywords.some((kw) => v.name.toLowerCase().includes(kw))) ||
    voices.find((v) => femaleKeywords.some((kw) => v.name.toLowerCase().includes(kw))) ||
    englishVoices[0]
  );
}

export const IntroVideoModal: React.FC<IntroVideoModalProps> = ({
  onClose,
  isProjector = false,
  gameTitle = 'Jeopardy Arena',
}) => {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [sceneElapsed, setSceneElapsed] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [voiceOverOn, setVoiceOverOn] = useState(true);

  const speechDoneRef = useRef(false);
  const speechSeqRef = useRef(0);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const speakDelayRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastStartedSceneRef = useRef<number>(-1);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);

  const voiceOverRef = useRef(voiceOverOn);
  const playingRef = useRef(playing);
  const sceneIndexRef = useRef(sceneIndex);
  const sceneElapsedRef = useRef(sceneElapsed);

  voiceOverRef.current = voiceOverOn;
  playingRef.current = playing;
  sceneIndexRef.current = sceneIndex;
  sceneElapsedRef.current = sceneElapsed;

  const activeScene = SCENES[sceneIndex] || SCENES[SCENES.length - 1];
  const totalElapsed = Math.min(
    TOTAL_SECONDS,
    getSceneStartTime(sceneIndex) + Math.min(sceneElapsed, activeScene.durationSec)
  );

  // Preload speech synthesis voices (handles async voiceschanged in Chromium/Firefox)
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      voicesRef.current = window.speechSynthesis.getVoices();
    };
    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, []);

  const stopSpeech = useCallback(() => {
    speechSeqRef.current += 1;
    if (speakDelayRef.current) {
      clearTimeout(speakDelayRef.current);
      speakDelayRef.current = null;
    }
    if (utteranceRef.current) {
      utteranceRef.current.onend = null;
      utteranceRef.current.onerror = null;
      utteranceRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const speakScene = useCallback(
    (idx: number, delayMs = 200) => {
      stopSpeech();
      const scene = SCENES[idx];
      if (!scene) return;

      if (!voiceOverRef.current || typeof window === 'undefined' || !('speechSynthesis' in window)) {
        speechDoneRef.current = true;
        return;
      }

      const seq = speechSeqRef.current;
      speechDoneRef.current = false;

      speakDelayRef.current = setTimeout(() => {
        speakDelayRef.current = null;
        if (speechSeqRef.current !== seq || !playingRef.current || !voiceOverRef.current) {
          return;
        }

        const utter = new SpeechSynthesisUtterance(scene.narration);
        utter.rate = 1.0;

        const availableVoices =
          voicesRef.current.length > 0 ? voicesRef.current : window.speechSynthesis.getVoices();
        const femaleVoice = selectFemaleEnglishVoice(availableVoices);

        if (femaleVoice) {
          utter.voice = femaleVoice;
          utter.pitch = 1.05;
        } else {
          utter.pitch = 1.15;
        }

        utter.onend = () => {
          if (speechSeqRef.current === seq) {
            speechDoneRef.current = true;
          }
        };
        utter.onerror = () => {
          if (speechSeqRef.current === seq) {
            speechDoneRef.current = true;
          }
        };

        // Keep strong reference to avoid Chromium GC cutting off speech mid-sentence
        utteranceRef.current = utter;
        window.speechSynthesis.speak(utter);
      }, delayMs);
    },
    [stopSpeech]
  );

  // Initial mount chime & cleanup
  useEffect(() => {
    soundManager.playDailyDouble();
    return () => {
      stopSpeech();
    };
  }, [stopSpeech]);

  // Speak only when entering a new scene while playing (never re-starts on pause/resume)
  useEffect(() => {
    if (!playing) return;
    if (lastStartedSceneRef.current === sceneIndex) return;

    lastStartedSceneRef.current = sceneIndex;
    if (sceneIndex > 0) {
      soundManager.playBuzzer();
    }
    speakScene(sceneIndex, sceneIndex > 0 ? 250 : 180);
  }, [sceneIndex, playing, speakScene]);

  // Synchronized playback clock: waits for both scene duration AND voiceover completion
  useEffect(() => {
    if (!playing) return;

    const interval = setInterval(() => {
      const current = SCENES[sceneIndexRef.current];
      if (!current) return;

      const next = Number((sceneElapsedRef.current + 0.1).toFixed(1));
      const minDurationMet = next >= current.durationSec;
      const safetyTimeoutMet = next >= current.durationSec + 8;
      const speechReady = !voiceOverRef.current || speechDoneRef.current || safetyTimeoutMet;

      if (minDurationMet && speechReady) {
        if (sceneIndexRef.current + 1 < SCENES.length) {
          sceneElapsedRef.current = 0;
          setSceneElapsed(0);
          setSceneIndex(sceneIndexRef.current + 1);
        } else {
          sceneElapsedRef.current = current.durationSec;
          setSceneElapsed(current.durationSec);
          setPlaying(false);
          soundManager.playVictoryFanfare();
        }
      } else {
        sceneElapsedRef.current = next;
        setSceneElapsed(next);
      }
    }, 100);

    return () => clearInterval(interval);
  }, [playing]);

  const handleTogglePlay = () => {
    if (playing) {
      setPlaying(false);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.pause();
      }
    } else {
      // If finished at end, restart from beginning
      if (sceneIndex === SCENES.length - 1 && sceneElapsed >= activeScene.durationSec) {
        lastStartedSceneRef.current = -1;
        sceneElapsedRef.current = 0;
        setSceneIndex(0);
        setSceneElapsed(0);
        setPlaying(true);
        soundManager.playDailyDouble();
        return;
      }
      setPlaying(true);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      } else if (voiceOverRef.current && !speechDoneRef.current && !utteranceRef.current) {
        speakScene(sceneIndex, 80);
      }
    }
  };

  const handleRestart = () => {
    stopSpeech();
    lastStartedSceneRef.current = -1;
    sceneElapsedRef.current = 0;
    setSceneIndex(0);
    setSceneElapsed(0);
    setPlaying(true);
    soundManager.playDailyDouble();
  };

  const handleJumpToScene = (idx: number) => {
    if (isProjector) return;
    stopSpeech();
    lastStartedSceneRef.current = -1;
    sceneElapsedRef.current = 0;
    setSceneIndex(idx);
    setSceneElapsed(0);
  };

  const handleToggleVoiceOver = () => {
    const next = !voiceOverOn;
    setVoiceOverOn(next);
    voiceOverRef.current = next;
    if (!next) {
      stopSpeech();
      speechDoneRef.current = true;
    } else if (playing) {
      speakScene(sceneIndex, 80);
    }
  };

  const progressPct = Math.min(100, (totalElapsed / TOTAL_SECONDS) * 100);
  const formatTime = (sec: number) => `0:${Math.floor(sec).toString().padStart(2, '0')}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-2 sm:p-6 md:p-8 overflow-y-auto">
      <div className="w-full max-w-5xl max-h-[calc(100dvh-1rem)] sm:max-h-[92vh] rounded-2xl sm:rounded-3xl bg-slate-950 border-2 border-amber-500/40 shadow-2xl overflow-hidden flex flex-col">
        {/* Video Viewport Stage */}
        <div className="relative flex-1 min-h-0 sm:flex-none sm:aspect-video bg-gradient-to-br from-blue-950 via-slate-950 to-indigo-950 p-4 sm:p-8 md:p-12 flex flex-col justify-between gap-4 overflow-y-auto sm:overflow-hidden">
          {/* Top Video Header */}
          <div className="flex items-center justify-between gap-2 z-10 shrink-0">
            <span className="px-3 sm:px-4 py-1 sm:py-1.5 rounded-full bg-amber-500 text-slate-950 font-black text-[10px] sm:text-xs uppercase tracking-widest whitespace-nowrap">
              {activeScene.badge}
            </span>
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[10px] sm:text-xs font-mono text-amber-300/80 uppercase tracking-wider truncate max-w-[140px] sm:max-w-xs">
                {gameTitle} · Official Rules Video
              </span>
              {!isProjector && onClose && (
                <button
                  onClick={() => {
                    stopSpeech();
                    onClose();
                  }}
                  className="p-1.5 sm:p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white transition shrink-0"
                  title="Close Intro Video"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Animated Center Stage */}
          <div className="my-auto flex flex-col items-center text-center space-y-4 sm:space-y-6 z-10 py-2 sm:py-0">
            {activeScene.id === 0 && (
              <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-2xl sm:rounded-3xl bg-amber-500 text-slate-950 flex items-center justify-center shadow-2xl shadow-amber-500/40 animate-bounce">
                <Sparkles className="w-8 h-8 sm:w-12 sm:h-12" />
              </div>
            )}

            {activeScene.id === 1 && (
              <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 animate-pulse">
                <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-2xl bg-white text-slate-950 flex items-center justify-center shadow-xl">
                  <QrCode className="w-10 h-10 sm:w-16 sm:h-16" />
                </div>
                <div className="px-4 py-2.5 sm:px-6 sm:py-4 rounded-2xl bg-blue-900 border-2 border-amber-400 font-mono text-xl sm:text-3xl font-black tracking-widest text-amber-300">
                  482 910
                </div>
              </div>
            )}

            {activeScene.id === 2 && (
              <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-gradient-to-tr from-amber-600 to-amber-400 text-slate-950 font-black text-lg sm:text-2xl flex flex-col items-center justify-center shadow-2xl shadow-amber-500/50 animate-pulse">
                <Zap className="w-7 h-7 sm:w-10 sm:h-10 fill-current" />
                BUZZ!
              </div>
            )}

            {activeScene.id === 3 && (
              <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-5">
                <div className="px-4 py-2.5 sm:px-6 sm:py-4 rounded-2xl bg-red-950/80 border-2 border-red-400 text-red-200 font-mono text-xl sm:text-3xl font-black flex items-center gap-2">
                  <Clock className="w-6 h-6 sm:w-8 sm:h-8" />
                  15s
                </div>
                <div className="px-4 py-2.5 sm:px-6 sm:py-4 rounded-2xl bg-amber-500/20 border-2 border-amber-400 text-amber-300 font-black text-sm sm:text-lg uppercase tracking-wider">
                  Steal Window Open!
                </div>
              </div>
            )}

            {activeScene.id === 4 && (
              <div className="flex flex-wrap items-end justify-center gap-2 sm:gap-4">
                <div className="px-3 py-2 sm:px-5 sm:py-4 rounded-xl sm:rounded-2xl bg-slate-800 border border-slate-600 text-slate-200 font-black text-xs sm:text-sm">
                  #2 · ₱1,600
                </div>
                <div className="px-4 py-3 sm:px-6 sm:py-6 rounded-xl sm:rounded-2xl bg-amber-500 text-slate-950 font-black text-sm sm:text-lg flex items-center gap-1.5 sm:gap-2 shadow-xl">
                  <Trophy className="w-4 h-4 sm:w-6 sm:h-6" />
                  #1 · ₱3,400
                </div>
                <div className="px-3 py-2 sm:px-5 sm:py-3 rounded-xl sm:rounded-2xl bg-amber-900/60 border border-amber-700 text-amber-200 font-black text-xs sm:text-sm">
                  #3 · ₱1,000
                </div>
              </div>
            )}

            <div className="max-w-2xl space-y-2 sm:space-y-3 px-1">
              <h2 className="text-2xl sm:text-3xl md:text-5xl font-black text-white tracking-tight leading-tight">
                {activeScene.title}
              </h2>
              <p className="text-xs sm:text-base md:text-lg text-blue-100/85 leading-relaxed">
                {activeScene.subtitle}
              </p>
            </div>
          </div>

          {/* Scene Dots */}
          <div className="flex items-center justify-center gap-2 z-10 shrink-0">
            {SCENES.map((s, idx) => (
              <button
                key={s.id}
                onClick={() => handleJumpToScene(idx)}
                className={`h-2 rounded-full transition-all ${
                  sceneIndex === idx ? 'w-8 sm:w-10 bg-amber-400' : 'w-2.5 bg-slate-700 hover:bg-slate-500'
                }`}
                title={s.badge}
              />
            ))}
          </div>
        </div>

        {/* Video Playback Controls Bar */}
        <div className="px-4 sm:px-6 py-3 sm:py-4 bg-slate-900 border-t border-slate-800 space-y-2.5 sm:space-y-3 shrink-0">
          {/* Progress Scrubber */}
          <div
            onClick={(e) => {
              if (isProjector) return;
              const rect = e.currentTarget.getBoundingClientRect();
              const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
              const targetSec = ratio * TOTAL_SECONDS;
              let acc = 0;
              for (let i = 0; i < SCENES.length; i++) {
                if (targetSec < acc + SCENES[i].durationSec || i === SCENES.length - 1) {
                  stopSpeech();
                  const offset = Number(Math.max(0, targetSec - acc).toFixed(1));
                  lastStartedSceneRef.current = -1;
                  sceneElapsedRef.current = offset;
                  setSceneIndex(i);
                  setSceneElapsed(offset);
                  break;
                }
                acc += SCENES[i].durationSec;
              }
            }}
            className="w-full h-2 rounded-full bg-slate-800 overflow-hidden cursor-pointer"
          >
            <div
              className="h-full bg-amber-400 transition-all duration-100"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
            <div className="flex items-center gap-2 sm:gap-3">
              {!isProjector && (
                <>
                  <button
                    onClick={handleTogglePlay}
                    className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition flex items-center gap-1.5"
                  >
                    {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                    {playing ? 'Pause' : 'Play'}
                  </button>
                  <button
                    onClick={handleRestart}
                    className="px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Replay
                  </button>
                </>
              )}
              <span className="text-xs font-mono text-slate-400 tabular-nums">
                {formatTime(totalElapsed)} / {formatTime(TOTAL_SECONDS)}
              </span>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <button
                onClick={handleToggleVoiceOver}
                className={`px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
                  voiceOverOn
                    ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {voiceOverOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                Voiceover {voiceOverOn ? 'On' : 'Off'}
              </button>

              {!isProjector && onClose && (
                <button
                  onClick={() => {
                    stopSpeech();
                    onClose();
                  }}
                  className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition"
                >
                  Done / Start Playing
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
