import React from 'react';
import { Achievement } from '../game/types';
import { X, Award, CheckCircle2 } from 'lucide-react';
import { soundManager } from '../game/audio';

interface AchievementsModalProps {
  achievements: Achievement[];
  onClose: () => void;
}

export const AchievementsModal: React.FC<AchievementsModalProps> = ({ achievements, onClose }) => {
  const unlockedCount = achievements.filter(a => a.unlocked).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-sm rounded-3xl bg-slate-900 border border-slate-700/80 p-5 shadow-2xl text-slate-100 flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="text-sm font-bold text-white">Достижения</h3>
              <span className="text-[11px] text-amber-400 font-semibold">
                Открыто: {unlockedCount} из {achievements.length}
              </span>
            </div>
          </div>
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

        {/* Список наград */}
        <div className="flex-1 overflow-y-auto my-3 pr-1 space-y-2.5">
          {achievements.map(ach => {
            const pct = Math.min(100, Math.round((ach.progress / ach.maxProgress) * 100));

            return (
              <div
                key={ach.id}
                className={`p-3 rounded-2xl border transition-all ${
                  ach.unlocked
                    ? 'bg-amber-950/20 border-amber-500/40 text-slate-100 shadow-md'
                    : 'bg-slate-800/40 border-slate-700/50 text-slate-400'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="text-2xl flex-shrink-0 select-none">{ach.icon}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className={`text-xs font-bold truncate ${ach.unlocked ? 'text-white' : 'text-slate-300'}`}>
                        {ach.title}
                      </h4>
                      {ach.unlocked && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />}
                    </div>
                    <p className="text-[11px] text-slate-400 leading-tight mt-0.5">{ach.description}</p>

                    {/* Полоска прогресса */}
                    {!ach.unlocked && (
                      <div className="mt-2">
                        <div className="flex justify-between text-[10px] text-slate-400 mb-0.5 font-mono">
                          <span>Прогресс:</span>
                          <span>
                            {ach.progress} / {ach.maxProgress}
                          </span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                          <div
                            style={{ width: `${pct}%` }}
                            className="h-full bg-amber-500/80 rounded-full transition-all duration-300"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <button
          onClick={() => {
            soundManager.playClick();
            onClose();
          }}
          className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition active:scale-95"
        >
          Закрыть
        </button>
      </div>
    </div>
  );
};
