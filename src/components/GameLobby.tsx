import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Users, Play, Copy, Check, ArrowLeft, Trash2, Shield, Tv, Film } from 'lucide-react';
import { GameSession } from '../types';

interface GameLobbyProps {
  session: GameSession;
  onStartGame: () => void;
  onBackToDashboard: () => void;
  onRemovePlayer: (playerId: string) => void;
  onToggleTeamMode: (enabled: boolean) => void;
  onPlayIntroVideo: () => void;
}

export const GameLobby: React.FC<GameLobbyProps> = ({
  session,
  onStartGame,
  onBackToDashboard,
  onRemovePlayer,
  onToggleTeamMode,
  onPlayIntroVideo,
}) => {
  const [copied, setCopied] = useState(false);
  const [copiedProjector, setCopiedProjector] = useState(false);
  const joinUrl = `${window.location.origin}?pin=${session.pin}`;
  const projectorUrl = `${window.location.origin}?mode=projector&pin=${session.pin}`;

  const copyPin = () => {
    navigator.clipboard.writeText(session.pin);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const copyProjectorUrl = () => {
    navigator.clipboard.writeText(projectorUrl);
    setCopiedProjector(true);
    setTimeout(() => setCopiedProjector(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 lg:p-10 space-y-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div className="flex items-center gap-4">
            <button
              onClick={onBackToDashboard}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 transition"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-black text-white">{session.gameTitle}</h1>
              <p className="text-xs text-slate-400">Live Game Lobby & Waiting Room</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={onPlayIntroVideo}
              className="px-4 py-3 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/40 text-indigo-300 font-semibold text-xs transition flex items-center gap-2"
            >
              <Film className="w-4 h-4" />
              Play Intro Video
            </button>

            <button
              onClick={copyProjectorUrl}
              className="px-4 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-amber-400 font-semibold text-xs transition flex items-center gap-2"
            >
              {copiedProjector ? <Check className="w-4 h-4 text-emerald-400" /> : <Tv className="w-4 h-4" />}
              {copiedProjector ? 'Projector URL Copied!' : 'Copy Projector Screen URL'}
            </button>

            <button
              onClick={onStartGame}
              className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition flex items-center gap-2 shadow-lg shadow-emerald-500/25"
            >
              <Play className="w-4 h-4 fill-current" />
              Start Live Game
            </button>
          </div>
        </div>

        {/* Main Grid: QR & PIN on left, Players on right */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: PIN & QR */}
          <div className="p-8 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col items-center text-center space-y-6">
            <div className="space-y-1">
              <span className="text-xs font-semibold text-amber-400 uppercase tracking-widest">Game PIN</span>
              <div className="flex items-center justify-center gap-3">
                <span className="text-5xl font-black font-mono tracking-widest text-white">{session.pin}</span>
                <button
                  onClick={copyPin}
                  className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                  title="Copy PIN"
                >
                  {copied ? <Check className="w-5 h-5 text-emerald-400" /> : <Copy className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white shadow-xl">
              <QRCodeSVG value={joinUrl} size={180} level="M" />
            </div>

            <p className="text-xs text-slate-400">
              Players scan the QR code or visit <strong className="text-slate-200">{window.location.host}</strong> and enter PIN <strong className="text-amber-400">{session.pin}</strong>.
            </p>
          </div>

          {/* Right: Connected Players */}
          <div className="lg:col-span-2 p-8 rounded-2xl bg-slate-900 border border-slate-800 space-y-6 flex flex-col justify-between">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">Connected Players</h3>
                    <p className="text-xs text-slate-400">{session.players.length} participants in lobby</p>
                  </div>
                </div>

                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={session.isTeamMode}
                    onChange={(e) => onToggleTeamMode(e.target.checked)}
                    className="rounded border-slate-700 bg-slate-950 text-amber-500 focus:ring-0"
                  />
                  Team Competition Mode
                </label>
              </div>

              {session.players.length === 0 ? (
                <div className="p-12 text-center rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                  <div className="w-12 h-12 rounded-full bg-slate-900 text-slate-500 flex items-center justify-center mx-auto animate-pulse">
                    <Users className="w-6 h-6" />
                  </div>
                  <p className="text-sm text-slate-400">Waiting for players to join...</p>
                  <p className="text-xs text-slate-500">
                    Press <strong>Play Intro Video</strong> anytime to show players how to play before starting!
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[350px] overflow-y-auto pr-2">
                  {session.players.map((p) => (
                    <div key={p.id} className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-sm font-bold text-white">{p.name}</span>
                      </div>
                      <button
                        onClick={() => onRemovePlayer(p.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition"
                        title="Remove Player"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-6 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-amber-400" />
                Server Authoritative Arbitration Enabled
              </span>
              <span>Ready to Start</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
