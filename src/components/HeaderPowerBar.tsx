import React from 'react';
import { GameEngine } from '../game/engine';
import { GAME_CONFIG } from '../game/gameConfig';
import { OwnerId } from '../game/types';

interface HeaderPowerBarProps {
  engine: GameEngine;
}

export const HeaderPowerBar: React.FC<HeaderPowerBarProps> = ({ engine }) => {
  const factions: OwnerId[] = ['player', 'bot1', 'bot2', 'bot3'];

  // Подсчет суммарной мощи (гарнизоны башен + солдаты на марше)
  const powerStats: Record<OwnerId, { towers: number; soldiers: number; totalStrength: number }> = {
    player: { towers: 0, soldiers: 0, totalStrength: 0 },
    bot1: { towers: 0, soldiers: 0, totalStrength: 0 },
    bot2: { towers: 0, soldiers: 0, totalStrength: 0 },
    bot3: { towers: 0, soldiers: 0, totalStrength: 0 },
    neutral: { towers: 0, soldiers: 0, totalStrength: 0 },
  };

  engine.towers.forEach(t => {
    powerStats[t.owner].towers += 1;
    powerStats[t.owner].soldiers += Math.floor(t.garrison);
    powerStats[t.owner].totalStrength += Math.floor(t.garrison);
  });

  engine.soldiers.forEach(s => {
    if (s.active) {
      powerStats[s.owner].soldiers += 1;
      powerStats[s.owner].totalStrength += 1;
    }
  });

  const activeFactions = factions.filter(
    f => powerStats[f].towers > 0 || powerStats[f].soldiers > 0
  );

  const grandTotal = activeFactions.reduce((sum, f) => sum + powerStats[f].totalStrength, 0) || 1;

  return (
    <div className="w-full max-w-xl mx-auto">
      {/* Сегментированная полоска силы армий */}
      <div className="h-2 w-full bg-slate-900/95 rounded-full overflow-hidden flex shadow-inner border border-slate-700/80">
        {activeFactions.map(faction => {
          const cfg = GAME_CONFIG.OWNERS[faction];
          const pct = (powerStats[faction].totalStrength / grandTotal) * 100;
          return (
            <div
              key={faction}
              style={{
                width: `${pct}%`,
                backgroundColor: cfg.color,
              }}
              className="h-full transition-all duration-300 relative"
            />
          );
        })}
      </div>

      {/* Индикаторы сторон с символами для дальтоников и числами */}
      <div className="flex items-center justify-between gap-2 mt-1 px-0.5 text-[11px] tabular-nums">
        {activeFactions.map(faction => {
          const cfg = GAME_CONFIG.OWNERS[faction];
          const stats = powerStats[faction];
          return (
            <div key={faction} className="flex items-center gap-1 font-medium whitespace-nowrap">
              <span className="text-xs leading-none">{cfg.symbolText}</span>
              <span style={{ color: cfg.lightColor }} className="font-semibold">
                {stats.towers} б.
              </span>
              <span className="text-slate-500">·</span>
              <span className="text-slate-100 font-bold">{stats.soldiers}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
