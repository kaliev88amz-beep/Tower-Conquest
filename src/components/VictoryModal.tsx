import React from 'react';
import { LevelResult } from '../game/types';
import { Star, Trophy, RotateCcw, ArrowRight, List } from 'lucide-react';
import { soundManager } from '../game/audio';

interface VictoryModalProps {
  result: LevelResult;
  timeLimit2Stars: number;
  hasNextLevel: boolean;
  onNextLevel: () => void;
  onRestart: () => void;
  onToMenu: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  result,
  timeLimit2Stars,
  hasNextLevel,
  onNextLevel,
  onRestart,
  onToMenu,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-300">
      <div className="w-full max-w-sm rounded-3xl bg-slate-900 border border-slate-700/80 p-6 shadow-2xl text-slate-100 text-center relative overflow-hidden">
        {/* Декоративное сияние */}
        <div className="absolute -top-20 -left-20 w-40 h-40 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center mx-auto mb-3 shadow-lg">
          <Trophy className="w-7 h-7" />
        </div>

        <h2 className="text-xl font-black text-white tracking-wide">ПОБЕДА!</h2>
        <p className="text-xs text-slate-400 mt-0.5">Все башни врагов покорены</p>

        {/* Звездочки с анимацией */}
        <div className="flex items-center justify-center gap-3 my-4">
          {[1, 2, 3].map(s => {
            const hasStar = s <= result.stars;
            return (
              <div
                key={s}
                className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all ${
                  hasStar
                    ? 'bg-amber-500/20 border border-amber-400/80 text-amber-400 scale-110 shadow-lg shadow-amber-500/20'
                    : 'bg-slate-800/60 border border-slate-700 text-slate-600 scale-95'
                }`}
              >
                <Star className={`w-6 h-6 ${hasStar ? 'fill-amber-400 text-amber-400' : ''}`} />
              </div>
            );
          })}
        </div>

        {/* Условия полученных звезд */}
        <div className="p-3 rounded-2xl bg-slate-800/60 border border-slate-700/60 text-left text-xs space-y-1.5 mb-4">
          <div className="flex items-center justify-between text-slate-300">
            <span>★ Победа на карте</span>
            <span className="text-emerald-400 font-bold">Выполнено</span>
          </div>
          <div className="flex items-center justify-between text-slate-300">
            <span>★★ Быстрее {timeLimit2Stars} сек</span>
            <span className={result.timeElapsed <= timeLimit2Stars ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
              {result.timeElapsed}с / {timeLimit2Stars}с
            </span>
          </div>
          <div className="flex items-center justify-between text-slate-300">
            <span>★★★ Без потери своих башен</span>
            <span className={!result.lostAnyTower ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
              {!result.lostAnyTower ? 'Идеально' : 'Были потери'}
            </span>
          </div>
        </div>

        {/* Статистика боя */}
        <div className="grid grid-cols-2 gap-2 text-xs mb-5">
          <div className="bg-slate-800/40 p-2 rounded-xl border border-slate-800">
            <span className="text-slate-400 block text-[10px]">Время боя:</span>
            <span className="font-bold text-white text-sm">{result.timeElapsed} сек</span>
          </div>
          <div className="bg-slate-800/40 p-2 rounded-xl border border-slate-800">
            <span className="text-slate-400 block text-[10px]">Захвачено башен:</span>
            <span className="font-bold text-white text-sm">{result.towersCaptured}</span>
          </div>
          <div className="bg-slate-800/40 p-2 rounded-xl border border-slate-800">
            <span className="text-slate-400 block text-[10px]">Отправлено войск:</span>
            <span className="font-bold text-white text-sm">{result.soldiersSent}</span>
          </div>
          <div className="bg-slate-800/40 p-2 rounded-xl border border-slate-800">
            <span className="text-slate-400 block text-[10px]">Потери армии:</span>
            <span className="font-bold text-white text-sm">{result.soldiersLost}</span>
          </div>
        </div>

        {/* Кнопки */}
        <div className="space-y-2">
          {hasNextLevel && (
            <button
              onClick={() => {
                soundManager.playClick();
                onNextLevel();
              }}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:scale-95 text-white font-bold text-sm shadow-xl flex items-center justify-center gap-2 transition"
            >
              <span>Следующий уровень</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => {
                soundManager.playClick();
                onRestart();
              }}
              className="py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 font-semibold text-xs border border-slate-700 flex items-center justify-center gap-1.5 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Заново</span>
            </button>
            <button
              onClick={() => {
                soundManager.playClick();
                onToMenu();
              }}
              className="py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 font-semibold text-xs border border-slate-700 flex items-center justify-center gap-1.5 transition"
            >
              <List className="w-3.5 h-3.5" />
              <span>Карта</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
