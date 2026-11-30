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
    durationSec: 5,
    badge: 'Welcome',
    title: 'Welcome to Jeopardy Arena!',
    subtitle: 'Get ready for fast-paced trivia, real-time wireless buzzers, and Philippine Peso prizes.',
    narration: 'Welcome to Jeopardy Arena! Get ready for fast-paced trivia and real-time wireless buzzers.',
  },
  {
    id: 1,
    durationSec: 6,
    badge: 'Step 1 · Join',
    title: 'Scan the QR Code or Enter the 6-Digit PIN',
    subtitle: 'No app download or account needed. Enter your display name on your phone to join.',
    narration: 'Step 1: Scan the QR code or enter the 6-digit PIN on your phone to join the game.',
  },
  {
    id: 2,
    durationSec: 6,
    badge: 'Step 2 · Buzz In',
    title: 'Watch the Screen & Tap BUZZ!',
    subtitle: 'When the host activates the buzzers, tap BUZZ! as fast as you can — first tap wins the floor.',
    narration: 'Step 2: When the buzzer activates, tap BUZZ as fast as you can. The first player to buzz gets to answer.',
  },
  {
    id: 3,
    durationSec: 6.5,
    badge: 'Step 3 · Answer & Steal',
    title: 'Beat the Timer — or Steal the Points!',
    subtitle: 'Answer before time runs out. Missed answers open a Steal window for other players!',
    narration: 'Step 3: Beat the answering timer! If a player misses, other players can buzz in to steal the points.',
  },
  {
    id: 4,
    durationSec: 6.5,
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
  const voiceOverRef = useRef(voiceOverOn);
  const playingRef = useRef(playing);
  const sceneIndexRef = useRef(sceneIndex);

  voiceOverRef.current = voiceOverOn;
  playingRef.current = playing;
  sceneIndexRef.current = sceneIndex;

  const activeScene = SCENES[sceneIndex] || SCENES[SCENES.length - 1];
  const totalElapsed = Math.min(
    TOTAL_SECONDS,
    getSceneStartTime(sceneIndex) + Math.min(sceneElapsed, activeScene.durationSec)
  );

  const stopSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const speakScene = useCallback(
    (idx: number) => {
      stopSpeech();
      const scene = SCENES[idx];
      if (!scene) return;

      if (!voiceOverRef.current || typeof window === 'undefined' || !('speechSynthesis' in window)) {
        speechDoneRef.current = true;
        return;
      }

      speechDoneRef.current = false;
      const utter = new SpeechSynthesisUtterance(scene.narration);
      utter.rate = 1.0;

      const voices = window.speechSynthesis.getVoices();
      const femaleKeywords = [
        'female', 'samantha', 'victoria', 'karen', 'moira', 'tessa', 'fiona',
        'zira', 'hazel', 'susan', 'aria', 'jenny', 'ava', 'allison', 'serena',
        'kate', 'libby', 'sonia', 'natasha', 'claire', 'ellen', 'joanna', 'salli',
      ];
      const englishVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
      const femaleVoice =
        englishVoices.find((v) =>
          femaleKeywords.some((kw) => v.name.toLowerCase().includes(kw))
        ) ||
        voices.find((v) =>
          femaleKeywords.some((kw) => v.name.toLowerCase().includes(kw))
        ) ||
        englishVoices[0];

      if (femaleVoice) {
        utter.voice = femaleVoice;
        utter.pitch = femaleKeywords.some((kw) => femaleVoice.name.toLowerCase().includes(kw))
          ? 1.05
          : 1.15;
      } else {
        utter.pitch = 1.15;
      }

      utter.onend = () => {
        speechDoneRef.current = true;
      };
      utter.onerror = () => {
        speechDoneRef.current = true;
      };

      window.speechSynthesis.speak(utter);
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

  // Trigger sound effect & voiceover whenever sceneIndex changes while playing
  useEffect(() => {
    if (!playing) return;
    if (sceneIndex > 0) {
      soundManager.playBuzzer();
    }
    speakScene(sceneIndex);
  }, [sceneIndex, playing, speakScene]);

  // Synchronized playback clock: waits for both minimum scene duration AND voiceover completion
  useEffect(() => {
    if (!playing) return;

    const interval = setInterval(() => {
      setSceneElapsed((prev) => {
        const next = Number((prev + 0.1).toFixed(1));
        const current = SCENES[sceneIndexRef.current];
        if (!current) return prev;

        const minDurationMet = next >= current.durationSec;
        const safetyTimeoutMet = next >= current.durationSec + 3.5;
        const speechReady = !voiceOverRef.current || speechDoneRef.current || safetyTimeoutMet;

        if (minDurationMet && speechReady) {
          if (sceneIndexRef.current + 1 < SCENES.length) {
            setSceneIndex(sceneIndexRef.current + 1);
            return 0;
          } else {
            setPlaying(false);
            soundManager.playVictoryFanfare();
            return current.durationSec;
          }
        }
        return next;
      });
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
        setSceneIndex(0);
        setSceneElapsed(0);
        setPlaying(true);
        soundManager.playDailyDouble();
        return;
      }
      setPlaying(true);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
    }
  };

  const handleRestart = () => {
    stopSpeech();
    setSceneIndex(0);
    setSceneElapsed(0);
    setPlaying(true);
    soundManager.playDailyDouble();
  };

  const handleJumpToScene = (idx: number) => {
    if (isProjector) return;
    stopSpeech();
    setSceneIndex(idx);
    setSceneElapsed(0);
    if (playing) {
      speakScene(idx);
    }
  };

  const handleToggleVoiceOver = () => {
    const next = !voiceOverOn;
    setVoiceOverOn(next);
    voiceOverRef.current = next;
    if (!next) {
      stopSpeech();
      speechDoneRef.current = true;
    } else if (playing) {
      speakScene(sceneIndex);
    }
  };

  const progressPct = Math.min(100, (totalElapsed / TOTAL_SECONDS) * 100);
  const formatTime = (sec: number) => `0:${Math.floor(sec).toString().padStart(2, '0')}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 sm:p-8">
      <div className="w-full max-w-5xl rounded-3xl bg-slate-950 border-2 border-amber-500/40 shadow-2xl overflow-hidden flex flex-col">
        {/* Video Viewport Stage */}
        <div className="relative aspect-video bg-gradient-to-br from-blue-950 via-slate-950 to-indigo-950 p-8 sm:p-12 flex flex-col justify-between overflow-hidden">
          {/* Top Video Header */}
          <div className="flex items-center justify-between z-10">
            <span className="px-4 py-1.5 rounded-full bg-amber-500 text-slate-950 font-black text-xs uppercase tracking-widest">
              {activeScene.badge}
            </span>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-amber-300/80 uppercase tracking-wider">
                {gameTitle} · Official Rules Video
              </span>
              {!isProjector && onClose && (
                <button
                  onClick={() => {
                    stopSpeech();
                    onClose();
                  }}
                  className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white transition"
                  title="Close Intro Video"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Animated Center Stage */}
          <div className="my-auto flex flex-col items-center text-center space-y-6 z-10">
            {activeScene.id === 0 && (
              <div className="w-24 h-24 rounded-3xl bg-amber-500 text-slate-950 flex items-center justify-center shadow-2xl shadow-amber-500/40 animate-bounce">
                <Sparkles className="w-12 h-12" />
              </div>
            )}

            {activeScene.id === 1 && (
              <div className="flex items-center gap-6 animate-pulse">
                <div className="w-24 h-24 rounded-2xl bg-white text-slate-950 flex items-center justify-center shadow-xl">
                  <QrCode className="w-16 h-16" />
                </div>
                <div className="px-6 py-4 rounded-2xl bg-blue-900 border-2 border-amber-400 font-mono text-3xl font-black tracking-widest text-amber-300">
                  482 910
                </div>
              </div>
            )}

            {activeScene.id === 2 && (
              <div className="w-32 h-32 rounded-full bg-gradient-to-tr from-amber-600 to-amber-400 text-slate-950 font-black text-2xl flex flex-col items-center justify-center shadow-2xl shadow-amber-500/50 animate-pulse">
                <Zap className="w-10 h-10 fill-current" />
                BUZZ!
              </div>
            )}

            {activeScene.id === 3 && (
              <div className="flex items-center gap-5">
                <div className="px-6 py-4 rounded-2xl bg-red-950/80 border-2 border-red-400 text-red-200 font-mono text-3xl font-black flex items-center gap-2">
                  <Clock className="w-8 h-8" />
                  15s
                </div>
                <div className="px-6 py-4 rounded-2xl bg-amber-500/20 border-2 border-amber-400 text-amber-300 font-black text-lg uppercase tracking-wider">
                  Steal Window Open!
                </div>
              </div>
            )}

            {activeScene.id === 4 && (
              <div className="flex items-end gap-4">
                <div className="px-5 py-4 rounded-2xl bg-slate-800 border border-slate-600 text-slate-200 font-black text-sm">
                  #2 · ₱1,600
                </div>
                <div className="px-6 py-6 rounded-2xl bg-amber-500 text-slate-950 font-black text-lg flex items-center gap-2 shadow-xl">
                  <Trophy className="w-6 h-6" />
                  #1 · ₱3,400
                </div>
                <div className="px-5 py-3 rounded-2xl bg-amber-900/60 border border-amber-700 text-amber-200 font-black text-sm">
                  #3 · ₱1,000
                </div>
              </div>
            )}

            <div className="max-w-2xl space-y-3">
              <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
                {activeScene.title}
              </h2>
              <p className="text-sm sm:text-lg text-blue-100/85">
                {activeScene.subtitle}
              </p>
            </div>
          </div>

          {/* Scene Dots */}
          <div className="flex items-center justify-center gap-2 z-10">
            {SCENES.map((s, idx) => (
              <button
                key={s.id}
                onClick={() => handleJumpToScene(idx)}
                className={`h-2 rounded-full transition-all ${
                  sceneIndex === idx ? 'w-10 bg-amber-400' : 'w-2.5 bg-slate-700 hover:bg-slate-500'
                }`}
                title={s.badge}
              />
            ))}
          </div>
        </div>

        {/* Video Playback Controls Bar */}
        <div className="px-6 py-4 bg-slate-900 border-t border-slate-800 space-y-3">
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
                  setSceneIndex(i);
                  setSceneElapsed(Number(Math.max(0, targetSec - acc).toFixed(1)));
                  if (playing) speakScene(i);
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

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {!isProjector && (
                <>
                  <button
                    onClick={handleTogglePlay}
                    className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition flex items-center gap-1.5"
                  >
                    {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                    {playing ? 'Pause' : 'Play'}
                  </button>
                  <button
                    onClick={handleRestart}
                    className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition flex items-center gap-1.5"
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

            <div className="flex items-center gap-3">
              <button
                onClick={handleToggleVoiceOver}
                className={`px-3 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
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
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition"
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
