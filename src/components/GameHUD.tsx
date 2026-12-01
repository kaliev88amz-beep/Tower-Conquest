import React from 'react';
import { Pause, RotateCcw, FastForward, Play, ShieldAlert } from 'lucide-react';
import { GAME_CONFIG } from '../game/gameConfig';
import { soundManager } from '../game/audio';

interface GameHUDProps {
  timeElapsed: number;
  gameSpeed: number;
  isPaused: boolean;
  sendRatio: number;
  selectedTowerCount: number;
  onTogglePause: () => void;
  onRestart: () => void;
  onToggleSpeed: () => void;
  onChangeSendRatio: (ratio: number) => void;
  levelName: string;
  isBoss?: boolean;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  timeElapsed,
  gameSpeed,
  isPaused,
  sendRatio,
  selectedTowerCount,
  onTogglePause,
  onRestart,
  onToggleSpeed,
  onChangeSendRatio,
  levelName,
  isBoss,
}) => {
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <>
      {/* ВЕРХНЯЯ ПАНЕЛЬ УПРАВЛЕНИЯ */}
      <div className="absolute top-0 left-0 right-0 z-20 pt-safe px-3 py-2 flex items-center justify-between pointer-events-auto bg-gradient-to-b from-slate-950/80 via-slate-950/40 to-transparent">
        {/* Индикатор уровня и таймер */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              soundManager.playClick();
              onTogglePause();
            }}
            className="w-9 h-9 rounded-xl bg-slate-900/90 border border-slate-700/80 flex items-center justify-center text-slate-200 hover:text-white active:scale-95 shadow-md backdrop-blur-sm"
            aria-label="Пауза"
          >
            {isPaused ? <Play className="w-4 h-4 text-emerald-400" /> : <Pause className="w-4 h-4" />}
          </button>

          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-slate-200 tracking-wide truncate max-w-[140px] sm:max-w-xs">
                {levelName}
              </span>
              {isBoss && (
                <span className="flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-rose-400 bg-rose-950/80 border border-rose-800/80 px-1.5 py-0.5 rounded">
                  <ShieldAlert className="w-3 h-3" /> Босс
                </span>
              )}
            </div>
            <span className="text-[11px] font-mono text-slate-400">{formatTime(timeElapsed)}</span>
          </div>
        </div>

        {/* Кнопки скорости x1/x2 и рестарта */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              soundManager.playClick();
              onToggleSpeed();
            }}
            className={`h-9 px-2.5 rounded-xl border flex items-center gap-1 text-xs font-bold transition active:scale-95 shadow-md backdrop-blur-sm ${
              gameSpeed === 2
                ? 'bg-amber-500/20 border-amber-500/60 text-amber-300'
                : 'bg-slate-900/90 border-slate-700/80 text-slate-300 hover:text-white'
            }`}
          >
            <FastForward className="w-3.5 h-3.5" />
            <span>x{gameSpeed}</span>
          </button>

          <button
            onClick={() => {
              soundManager.playClick();
              onRestart();
            }}
            className="w-9 h-9 rounded-xl bg-slate-900/90 border border-slate-700/80 flex items-center justify-center text-slate-300 hover:text-white active:scale-95 shadow-md backdrop-blur-sm"
            aria-label="Перезапуск"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* НИЖНЯЯ ПАНЕЛЬ: ПЕРЕКЛЮЧАТЕЛЬ ДОЛИ ОТПРАВКИ И СТАТУС ВЫБОРА */}
      <div className="absolute bottom-0 left-0 right-0 z-20 pb-safe px-3 py-3 pointer-events-auto flex flex-col items-center gap-2 bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-transparent">
        {selectedTowerCount > 1 && (
          <div className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-600/90 text-white shadow-lg border border-blue-400/40 animate-pulse">
            Выбрано башен: {selectedTowerCount} — ведите к цели!
          </div>
        )}

        <div className="flex items-center gap-2 bg-slate-900/95 border border-slate-800 p-1 rounded-2xl shadow-2xl backdrop-blur-md">
          <span className="text-[11px] font-semibold text-slate-400 pl-2 pr-1 select-none">
            Отправка:
          </span>
          {GAME_CONFIG.SEND_RATIOS.map(ratio => {
            const pct = Math.round(ratio * 100);
            const isSelected = sendRatio === ratio;
            return (
              <button
                key={ratio}
                onClick={() => {
                  soundManager.playClick();
                  onChangeSendRatio(ratio);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95 ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                {pct}%
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
};
