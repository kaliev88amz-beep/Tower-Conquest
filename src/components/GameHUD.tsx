import React from 'react';
import { Pause, RotateCcw, FastForward, Play, ShieldAlert } from 'lucide-react';
import { GAME_CONFIG } from '../game/gameConfig';
import { GameEngine } from '../game/engine';
import { soundManager } from '../game/audio';
import { HeaderPowerBar } from './HeaderPowerBar';

interface GameHUDProps {
  engine: GameEngine;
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
  engine,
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
      {/* ВЕРХНЯЯ ПАНЕЛЬ УПРАВЛЕНИЯ И ПОЛОСКА СИЛЫ (в одном потоке без наложений и вырезов) */}
      <div
        className="absolute top-0 left-0 right-0 z-20 pointer-events-none flex flex-col gap-2 px-3 pb-3 bg-gradient-to-b from-slate-950/92 via-slate-950/60 to-transparent"
        style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 8px)' }}
      >
        <div className="flex items-center justify-between gap-2 pointer-events-auto">
          {/* Пауза, название уровня и таймер */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => {
                soundManager.playClick();
                onTogglePause();
              }}
              className="w-11 h-11 shrink-0 rounded-xl bg-slate-900/95 border border-slate-700/80 flex items-center justify-center text-slate-200 hover:text-white active:scale-95 shadow-md backdrop-blur-sm"
              aria-label="Пауза"
            >
              {isPaused ? <Play className="w-4 h-4 text-emerald-400" /> : <Pause className="w-4 h-4" />}
            </button>

            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-xs font-bold text-slate-100 tracking-wide truncate max-w-[165px] sm:max-w-xs">
                  {levelName}
                </span>
                {isBoss && (
                  <span className="shrink-0 flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-rose-400 bg-rose-950/85 border border-rose-800/80 px-1.5 py-0.5 rounded">
                    <ShieldAlert className="w-3 h-3" /> Босс
                  </span>
                )}
              </div>
              <span className="text-[11px] font-mono text-slate-300 tabular-nums">
                {formatTime(timeElapsed)}
              </span>
            </div>
          </div>

          {/* Кнопки скорости x1/x2 и рестарта */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => {
                soundManager.playClick();
                onToggleSpeed();
              }}
              className={`h-11 px-3 rounded-xl border flex items-center gap-1 text-xs font-bold transition active:scale-95 shadow-md backdrop-blur-sm tabular-nums ${
                gameSpeed === 2
                  ? 'bg-amber-500/20 border-amber-500/60 text-amber-300'
                  : 'bg-slate-900/95 border-slate-700/80 text-slate-200 hover:text-white'
              }`}
              aria-label="Скорость игры"
            >
              <FastForward className="w-3.5 h-3.5" />
              <span>x{gameSpeed}</span>
            </button>

            <button
              onClick={() => {
                soundManager.playClick();
                onRestart();
              }}
              className="w-11 h-11 rounded-xl bg-slate-900/95 border border-slate-700/80 flex items-center justify-center text-slate-200 hover:text-white active:scale-95 shadow-md backdrop-blur-sm"
              aria-label="Перезапуск"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        <HeaderPowerBar engine={engine} />
      </div>

      {/* НИЖНЯЯ ПАНЕЛЬ: ПЕРЕКЛЮЧАТЕЛЬ ДОЛИ ОТПРАВКИ И СТАТУС ВЫБОРА */}
      <div
        className="absolute bottom-0 left-0 right-0 z-20 pointer-events-none flex flex-col items-center gap-2 px-3 pt-2 bg-gradient-to-t from-slate-950/95 via-slate-950/65 to-transparent"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 14px)' }}
      >
        {selectedTowerCount > 1 && (
          <div className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-blue-600/95 text-white shadow-lg border border-blue-400/40 tabular-nums">
            Выбрано башен: {selectedTowerCount} — ведите к цели
          </div>
        )}

        <div className="pointer-events-auto flex items-center gap-1.5 bg-slate-900/95 border border-slate-700/80 p-1 rounded-2xl shadow-2xl backdrop-blur-md">
          <span className="text-[11px] font-semibold text-slate-400 pl-2.5 pr-1 select-none">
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
                className={`min-h-[44px] min-w-[54px] px-3 rounded-xl text-xs font-bold transition-all active:scale-95 tabular-nums ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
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

