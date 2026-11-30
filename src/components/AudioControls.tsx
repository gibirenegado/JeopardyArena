import React, { useState } from 'react';
import { Volume2, VolumeX, Music } from 'lucide-react';
import { soundManager } from '../utils/soundEffects';

export const AudioControls: React.FC = () => {
  const [sfxOn, setSfxOn] = useState(soundManager.isSfxEnabled());
  const [musicOn, setMusicOn] = useState(soundManager.isMusicPlaying());
  const [volume, setVolume] = useState(soundManager.getVolume());

  const toggleSfx = () => {
    const next = !sfxOn;
    soundManager.setSfxEnabled(next);
    setSfxOn(next);
    if (!next && musicOn) {
      soundManager.stopBackgroundMusic();
      setMusicOn(false);
    }
  };

  const toggleMusic = () => {
    const next = soundManager.toggleBackgroundMusic();
    setMusicOn(next);
    if (next && !sfxOn) {
      soundManager.setSfxEnabled(true);
      setSfxOn(true);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    soundManager.setVolume(val);
  };

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800">
      <button
        onClick={toggleSfx}
        title={sfxOn ? 'Mute Sound Effects' : 'Enable Sound Effects'}
        className={`p-1.5 rounded-lg transition flex items-center gap-1 text-xs font-semibold ${
          sfxOn ? 'text-amber-400 hover:bg-slate-800' : 'text-slate-500 hover:bg-slate-800'
        }`}
      >
        {sfxOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        <span className="hidden sm:inline">{sfxOn ? 'SFX On' : 'Muted'}</span>
      </button>

      <button
        onClick={toggleMusic}
        title={musicOn ? 'Stop Background Music' : 'Play Background Music'}
        className={`p-1.5 rounded-lg transition flex items-center gap-1 text-xs font-semibold ${
          musicOn ? 'bg-amber-500/15 text-amber-400' : 'text-slate-400 hover:bg-slate-800'
        }`}
      >
        <Music className="w-4 h-4" />
        <span className="hidden sm:inline">{musicOn ? 'Music On' : 'Music Off'}</span>
      </button>

      <input
        type="range"
        min="0"
        max="1"
        step="0.05"
        value={volume}
        onChange={handleVolumeChange}
        aria-label="Master Volume"
        className="w-16 accent-amber-500 cursor-pointer hidden md:block"
      />
    </div>
  );
};
