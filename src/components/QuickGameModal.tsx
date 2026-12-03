import React, { useState } from 'react';
import { Difficulty, CampaignLevelConfig } from '../game/types';
import { generateQuickGameMap } from '../game/mapGenerator';
import { X, Play, Swords, Shield, Bot } from 'lucide-react';
import { soundManager } from '../game/audio';

interface QuickGameModalProps {
  onStartGame: (level: CampaignLevelConfig) => void;
  onClose: () => void;
}

export const QuickGameModal: React.FC<QuickGameModalProps> = ({ onStartGame, onClose }) => {
  const [epoch, setEpoch] = useState<1 | 2 | 3>(1);
  const [botCount, setBotCount] = useState<1 | 2 | 3>(1);
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [density, setDensity] = useState<'sparse' | 'normal' | 'dense'>('normal');

  const handleStart = () => {
    soundManager.playClick();
    const map = generateQuickGameMap({
      botCount,
      difficulty,
      towerDensity: density,
      epoch,
    });
    onStartGame(map);
  };

  const diffNames: Record<Difficulty, { label: string; desc: string }> = {
    easy: { label: 'Лёгкий', desc: 'Бот медлит и ошибается (3.4с)' },
    medium: { label: 'Средний', desc: 'Умеренная агрессия и оценка целей (2.4с)' },
    hard: { label: 'Сложный', desc: 'Атаки несколькими башнями, +5% бонус (1.75с)' },
    expert: { label: 'Эксперт', desc: 'Координация клещей, +12% бонус (1.25с)' },
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm rounded-2xl bg-slate-900 border border-slate-800 p-5 shadow-2xl text-slate-100 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Swords className="w-4 h-4 text-amber-400" />
            <span>Быстрая игра</span>
          </h3>
          <button
            onClick={() => {
              soundManager.playClick();
              onClose();
            }}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {/* Выбор Эпохи */}
          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1.5">
              Эпоха и вооружение:
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => {
                  soundManager.playClick();
                  setEpoch(1);
                }}
                className={`p-2.5 min-h-[44px] rounded-xl text-left border transition active:scale-95 ${
                  epoch === 1
                    ? 'bg-blue-600/25 border-blue-500 text-white shadow-md'
                    : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <div className="text-xs font-bold whitespace-nowrap">Эпоха I</div>
                <div className="text-[10px] text-slate-400 truncate">до 30 ур.</div>
              </button>
              <button
                onClick={() => {
                  soundManager.playClick();
                  setEpoch(2);
                }}
                className={`p-2.5 min-h-[44px] rounded-xl text-left border transition active:scale-95 ${
                  epoch === 2
                    ? 'bg-cyan-600/25 border-cyan-400 text-white shadow-md'
                    : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <div className="text-xs font-bold whitespace-nowrap">Эпоха II</div>
                <div className="text-[10px] text-slate-400 truncate">Тесла • 60</div>
              </button>
              <button
                onClick={() => {
                  soundManager.playClick();
                  setEpoch(3);
                }}
                className={`p-2.5 min-h-[44px] rounded-xl text-left border transition active:scale-95 ${
                  epoch === 3
                    ? 'bg-rose-600/25 border-rose-400 text-white shadow-md'
                    : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <div className="text-xs font-bold whitespace-nowrap">Эпоха III</div>
                <div className="text-[10px] text-slate-400 truncate">Лазер • 100</div>
              </button>
            </div>
          </div>

          {/* Число соперников */}
          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1.5 flex items-center gap-1">
              <Bot className="w-3.5 h-3.5 text-blue-400" />
              <span>Число ботов-соперников:</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[1, 2, 3].map(cnt => (
                <button
                  key={cnt}
                  onClick={() => {
                    soundManager.playClick();
                    setBotCount(cnt as 1 | 2 | 3);
                  }}
                  className={`py-2.5 rounded-xl text-xs font-bold transition active:scale-95 border ${
                    botCount === cnt
                      ? 'bg-blue-600 border-blue-400 text-white shadow-md'
                      : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {cnt} {cnt === 1 ? 'бот' : cnt === 2 ? 'бота' : 'бота'}
                </button>
              ))}
            </div>
          </div>

          {/* Сложность */}
          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1.5 flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-emerald-400" />
              <span>Сложность интеллекта:</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['easy', 'medium', 'hard', 'expert'] as Difficulty[]).map(d => (
                <button
                  key={d}
                  onClick={() => {
                    soundManager.playClick();
                    setDifficulty(d);
                  }}
                  className={`p-2 rounded-xl text-left border transition active:scale-95 ${
                    difficulty === d
                      ? 'bg-indigo-600/30 border-indigo-500 text-white shadow-md'
                      : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  <div className="text-xs font-bold">{diffNames[d].label}</div>
                  <div className="text-[10px] text-slate-400 truncate">{diffNames[d].desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Плотность карты */}
          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1.5">
              Плотность башен на карте:
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['sparse', 'normal', 'dense'] as const).map(dens => (
                <button
                  key={dens}
                  onClick={() => {
                    soundManager.playClick();
                    setDensity(dens);
                  }}
                  className={`py-2.5 rounded-xl text-xs font-bold transition active:scale-95 border ${
                    density === dens
                      ? 'bg-amber-600 border-amber-400 text-white shadow-md'
                      : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {dens === 'sparse' ? 'Редкая' : dens === 'normal' ? 'Обычная' : 'Плотная'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Кнопка старта */}
        <button
          onClick={handleStart}
          className="mt-6 w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:scale-95 text-white font-bold text-sm shadow-xl flex items-center justify-center gap-2 transition"
        >
          <Play className="w-4 h-4 fill-white" />
          <span>Генерировать и начать</span>
        </button>
      </div>
    </div>
  );
};
