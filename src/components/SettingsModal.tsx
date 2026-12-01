import React from 'react';
import { GameSettings } from '../game/types';
import { X, Volume2, Music, Smartphone, Shield, Trash2 } from 'lucide-react';
import { soundManager } from '../game/audio';

interface SettingsModalProps {
  settings: GameSettings;
  onUpdateSettings: (newSettings: Partial<GameSettings>) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onUpdateSettings,
  onResetProgress,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-sm rounded-3xl bg-slate-900 border border-slate-700/80 p-5 shadow-2xl text-slate-100">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <h3 className="text-base font-bold text-white">Настройки игры</h3>
          <button
            onClick={() => {
              soundManager.playClick();
              onClose();
            }}
            className="p-1 rounded-lg text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          {/* Звуковые эффекты */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-800/60 border border-slate-700/50">
            <div className="flex items-center gap-2.5">
              <Volume2 className="w-4 h-4 text-blue-400" />
              <div>
                <div className="text-xs font-bold text-white">Звуковые эффекты</div>
                <div className="text-[10px] text-slate-400">Свист стрел, бой, захваты</div>
              </div>
            </div>
            <button
              onClick={() => {
                soundManager.playClick();
                onUpdateSettings({ soundEnabled: !settings.soundEnabled });
              }}
              className={`w-12 h-6 rounded-full transition-colors relative ${
                settings.soundEnabled ? 'bg-blue-600' : 'bg-slate-700'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  settings.soundEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Музыка */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-800/60 border border-slate-700/50">
            <div className="flex items-center gap-2.5">
              <Music className="w-4 h-4 text-indigo-400" />
              <div>
                <div className="text-xs font-bold text-white">Фоновая музыка</div>
                <div className="text-[10px] text-slate-400">Тактический саундтрек</div>
              </div>
            </div>
            <button
              onClick={() => {
                soundManager.playClick();
                onUpdateSettings({ musicEnabled: !settings.musicEnabled });
              }}
              className={`w-12 h-6 rounded-full transition-colors relative ${
                settings.musicEnabled ? 'bg-blue-600' : 'bg-slate-700'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  settings.musicEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Вибрация */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-800/60 border border-slate-700/50">
            <div className="flex items-center gap-2.5">
              <Smartphone className="w-4 h-4 text-emerald-400" />
              <div>
                <div className="text-xs font-bold text-white">Тактильный отклик</div>
                <div className="text-[10px] text-slate-400">Вибрация при отправке и захвате</div>
              </div>
            </div>
            <button
              onClick={() => {
                soundManager.playClick();
                onUpdateSettings({ vibrationEnabled: !settings.vibrationEnabled });
              }}
              className={`w-12 h-6 rounded-full transition-colors relative ${
                settings.vibrationEnabled ? 'bg-blue-600' : 'bg-slate-700'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  settings.vibrationEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Радиусы обороны */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-800/60 border border-slate-700/50">
            <div className="flex items-center gap-2.5">
              <Shield className="w-4 h-4 text-amber-400" />
              <div>
                <div className="text-xs font-bold text-white">Радиус обстрела</div>
                <div className="text-[10px] text-slate-400">Показывать зоны башен 10+ уровня</div>
              </div>
            </div>
            <button
              onClick={() => {
                soundManager.playClick();
                onUpdateSettings({ showDefenseRadius: !settings.showDefenseRadius });
              }}
              className={`w-12 h-6 rounded-full transition-colors relative ${
                settings.showDefenseRadius ? 'bg-blue-600' : 'bg-slate-700'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  settings.showDefenseRadius ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Сброс прогресса */}
          <div className="pt-2">
            <button
              onClick={() => {
                if (window.confirm('Вы уверены, что хотите сбросить весь прогресс кампании и звёзды?')) {
                  soundManager.playClick();
                  onResetProgress();
                }
              }}
              className="w-full py-2.5 rounded-xl border border-rose-900/60 bg-rose-950/30 hover:bg-rose-950/60 text-rose-400 text-xs font-semibold flex items-center justify-center gap-2 transition active:scale-95"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Сбросить прогресс кампании</span>
            </button>
          </div>
        </div>

        <button
          onClick={() => {
            soundManager.playClick();
            onClose();
          }}
          className="mt-5 w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition active:scale-95"
        >
          Готово
        </button>
      </div>
    </div>
  );
};
