import React from 'react';
import { BookOpen, ArrowLeft, CheckCircle2, HelpCircle } from 'lucide-react';

interface HelpCenterProps {
  onBack: () => void;
}

export const HelpCenter: React.FC<HelpCenterProps> = ({ onBack }) => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 lg:p-10 space-y-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex items-center justify-between pb-6 border-b border-slate-800">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 transition"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-black text-white">Help Center & Instructions</h1>
              <p className="text-xs text-slate-400">Guides for hosts, players, and game rules.</p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-amber-400" />
              Quick Start Guide for Hosts
            </h3>
            <ul className="space-y-2 text-sm text-slate-300">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Create a new Jeopardy game or use the AI Generator to instantly build questions on any topic.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Launch a live session to display your unique 6-digit PIN and QR code on the projector screen.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Control buzzer activation, judge answers, award or deduct points, and guide your audience through Daily Doubles.</span>
              </li>
            </ul>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-indigo-400" />
              Frequently Asked Questions
            </h3>
            <div className="space-y-4 text-sm">
              <div className="space-y-1">
                <p className="font-semibold text-white">Do players need to download an app or create an account?</p>
                <p className="text-slate-400">No! Players simply scan the host's QR code or enter the 6-digit PIN on any mobile browser to join instantly as wireless buzzers.</p>
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-white">How does the AI Question Generator work?</p>
                <p className="text-slate-400">Powered by Gemini AI, the generator automatically constructs balanced categories, clues, correct answers, and Daily Doubles based on your chosen topic and difficulty.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
