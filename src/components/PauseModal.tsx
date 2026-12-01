import React from 'react';
import { Play, RotateCcw, List, Settings, Volume2, VolumeX, Music } from 'lucide-react';
import { GameSettings } from '../game/types';
import { soundManager } from '../game/audio';

interface PauseModalProps {
  settings: GameSettings;
  onResume: () => void;
  onRestart: () => void;
  onToMenu: () => void;
  onOpenSettings: () => void;
  onToggleSound: () => void;
  onToggleMusic: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  settings,
  onResume,
  onRestart,
  onToMenu,
  onOpenSettings,
  onToggleSound,
  onToggleMusic,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-xs rounded-3xl bg-slate-900 border border-slate-700/80 p-5 shadow-2xl text-slate-100 text-center">
        <h2 className="text-lg font-black text-white tracking-wide mb-4">ПАУЗА</h2>

        <div className="flex justify-center gap-3 mb-5">
          <button
            onClick={() => {
              soundManager.playClick();
              onToggleSound();
            }}
            className={`w-11 h-11 rounded-2xl flex items-center justify-center border transition active:scale-95 ${
              settings.soundEnabled
                ? 'bg-blue-600/30 border-blue-500 text-blue-400'
                : 'bg-slate-800/80 border-slate-700 text-slate-500'
            }`}
            aria-label="Звуки"
          >
            {settings.soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>

          <button
            onClick={() => {
              soundManager.playClick();
              onToggleMusic();
            }}
            className={`w-11 h-11 rounded-2xl flex items-center justify-center border transition active:scale-95 ${
              settings.musicEnabled
                ? 'bg-indigo-600/30 border-indigo-500 text-indigo-400'
                : 'bg-slate-800/80 border-slate-700 text-slate-500'
            }`}
            aria-label="Музыка"
          >
            <Music className="w-5 h-5" />
          </button>

          <button
            onClick={() => {
              soundManager.playClick();
              onOpenSettings();
            }}
            className="w-11 h-11 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-center justify-center text-slate-300 hover:text-white transition active:scale-95"
            aria-label="Настройки"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2">
          <button
            onClick={() => {
              soundManager.playClick();
              onResume();
            }}
            className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 active:scale-95 text-white font-bold text-sm shadow-xl flex items-center justify-center gap-2 transition"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Продолжить</span>
          </button>

          <button
            onClick={() => {
              soundManager.playClick();
              onRestart();
            }}
            className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 font-semibold text-xs border border-slate-700 flex items-center justify-center gap-1.5 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Начать заново</span>
          </button>

          <button
            onClick={() => {
              soundManager.playClick();
              onToMenu();
            }}
            className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 font-semibold text-xs border border-slate-700 flex items-center justify-center gap-1.5 transition"
          >
            <List className="w-3.5 h-3.5" />
            <span>Карта кампании</span>
          </button>
        </div>
      </div>
    </div>
  );
};
