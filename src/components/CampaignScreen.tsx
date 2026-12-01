import React, { useState } from 'react';
import { CAMPAIGN_LEVELS } from '../game/campaignLevels';
import { CampaignLevelConfig } from '../game/types';
import { Star, ArrowLeft, ShieldAlert, Play, Lock, Zap } from 'lucide-react';
import { soundManager } from '../game/audio';

interface CampaignScreenProps {
  unlockedLevel: number;
  levelStars: Record<number, number>;
  onSelectLevel: (level: CampaignLevelConfig) => void;
  onBackToMenu: () => void;
}

export const CampaignScreen: React.FC<CampaignScreenProps> = ({
  unlockedLevel,
  levelStars,
  onSelectLevel,
  onBackToMenu,
}) => {
  const [selectedPreview, setSelectedPreview] = useState<CampaignLevelConfig | null>(null);

  const totalStars = Object.values(levelStars).reduce((sum, s) => sum + s, 0);

  // Группировка по биомам
  const chapters = [
    { name: 'Глава 1: Зеленые луга', range: [1, 8], biome: 'meadow', color: 'from-emerald-950/60 to-emerald-900/30' },
    { name: 'Глава 2: Пустынные каньоны', range: [9, 16], biome: 'desert', color: 'from-amber-950/60 to-amber-900/30' },
    { name: 'Глава 3: Ледяные пустоши', range: [17, 24], biome: 'snow', color: 'from-sky-950/60 to-sky-900/30' },
    { name: 'Глава 4: Лавовые пики', range: [25, 30], biome: 'lava', color: 'from-rose-950/60 to-rose-900/30' },
  ];

  return (
    <div className="fixed inset-0 z-30 bg-slate-950 text-slate-100 flex flex-col overflow-hidden">
      {/* Шапка кампании */}
      <div className="pt-safe px-4 py-3 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between shadow-lg">
        <button
          onClick={() => {
            soundManager.playClick();
            onBackToMenu();
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 transition active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Меню</span>
        </button>

        <div className="text-center">
          <h2 className="text-sm font-bold text-white tracking-wide">Карта Кампании</h2>
          <span className="text-[11px] text-slate-400">30 тактических уровней</span>
        </div>

        {/* Звезды */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-bold">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          <span>{totalStars} / 90</span>
        </div>
      </div>

      {/* Список глав и уровней */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6 max-w-2xl mx-auto w-full pb-16">
        {chapters.map(chap => {
          const chapterLevels = CAMPAIGN_LEVELS.filter(
            lvl => lvl.id >= chap.range[0] && lvl.id <= chap.range[1]
          );

          return (
            <div
              key={chap.name}
              className={`rounded-2xl border border-slate-800 bg-gradient-to-br ${chap.color} p-4 shadow-xl`}
            >
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 flex items-center justify-between">
                <span>{chap.name}</span>
                <span className="text-[10px] text-slate-400 lowercase">
                  ур. {chap.range[0]}–{chap.range[1]}
                </span>
              </h3>

              <div className="grid grid-cols-4 sm:grid-cols-4 gap-2.5">
                {chapterLevels.map(level => {
                  const isUnlocked = level.id <= unlockedLevel;
                  const stars = levelStars[level.id] || 0;

                  return (
                    <button
                      key={level.id}
                      disabled={!isUnlocked}
                      onClick={() => {
                        soundManager.playClick();
                        setSelectedPreview(level);
                      }}
                      className={`relative flex flex-col items-center justify-center p-2.5 rounded-xl border transition-all active:scale-95 ${
                        !isUnlocked
                          ? 'bg-slate-900/40 border-slate-800/60 opacity-50 cursor-not-allowed'
                          : level.isBoss
                          ? 'bg-rose-950/40 border-rose-600/70 shadow-lg shadow-rose-900/20 hover:border-rose-500'
                          : 'bg-slate-900/80 border-slate-700/80 hover:border-blue-500/80 shadow-md'
                      }`}
                    >
                      {/* Номер уровня или замок */}
                      <div className="flex items-center gap-1">
                        {!isUnlocked ? (
                          <Lock className="w-4 h-4 text-slate-500" />
                        ) : level.isBoss ? (
                          <ShieldAlert className="w-4 h-4 text-rose-400 animate-pulse" />
                        ) : (
                          <span className="text-sm font-black text-white">{level.id}</span>
                        )}
                      </div>

                      {/* Звездочки */}
                      {isUnlocked && (
                        <div className="flex items-center gap-0.5 mt-1">
                          {[1, 2, 3].map(s => (
                            <Star
                              key={s}
                              className={`w-2.5 h-2.5 ${
                                s <= stars
                                  ? 'text-amber-400 fill-amber-400'
                                  : 'text-slate-600'
                              }`}
                            />
                          ))}
                        </div>
                      )}

                      {level.isBoss && isUnlocked && (
                        <span className="text-[9px] font-black uppercase text-rose-400 mt-0.5">
                          Босс
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Модальное окно предпросмотра выбранного уровня */}
      {selectedPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl bg-slate-900 border border-slate-700 p-5 shadow-2xl text-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-400">
                  Уровень {selectedPreview.id}
                </span>
                <h3 className="text-base font-extrabold text-white flex items-center gap-1.5">
                  {selectedPreview.name}
                  {selectedPreview.isBoss && (
                    <span className="text-[10px] font-black uppercase text-rose-400 bg-rose-950 border border-rose-800 px-1.5 py-0.5 rounded">
                      Босс
                    </span>
                  )}
                </h3>
              </div>
              <button
                onClick={() => setSelectedPreview(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <p className="mt-3 text-xs text-slate-300 leading-relaxed">
              {selectedPreview.description}
            </p>

            {/* Задачи на звезды */}
            <div className="mt-4 p-3 rounded-xl bg-slate-800/60 border border-slate-700/50 space-y-1.5 text-xs">
              <div className="font-semibold text-slate-400 text-[11px] mb-1">Условия звезд:</div>
              <div className="flex items-center gap-2 text-slate-200">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span>1★ Захватить все вражеские башни</span>
              </div>
              <div className="flex items-center gap-2 text-slate-200">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span>2★ Победить быстрее {selectedPreview.timeLimit2Stars} сек</span>
              </div>
              <div className="flex items-center gap-2 text-slate-200">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span>3★ Не потерять ни одной своей башни</span>
              </div>
            </div>

            {/* Кнопка В бой */}
            <button
              onClick={() => {
                soundManager.playClick();
                onSelectLevel(selectedPreview);
              }}
              className="mt-5 w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:scale-95 text-white font-bold text-sm shadow-xl flex items-center justify-center gap-2 transition"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>В бой!</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
