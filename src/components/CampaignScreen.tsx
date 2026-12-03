import React, { useState } from 'react';
import { CAMPAIGN_LEVELS } from '../game/campaignLevels';
import { CampaignLevelConfig } from '../game/types';
import { Star, ArrowLeft, ShieldAlert, Play, Lock, Zap, Rocket } from 'lucide-react';
import { soundManager } from '../game/audio';

interface CampaignScreenProps {
  unlockedLevel: number;
  unlockedLevelEpoch2: number;
  unlockedLevelEpoch3: number;
  levelStars: Record<number, number>;
  onSelectLevel: (level: CampaignLevelConfig) => void;
  onBackToMenu: () => void;
}

export const CampaignScreen: React.FC<CampaignScreenProps> = ({
  unlockedLevel,
  unlockedLevelEpoch2,
  unlockedLevelEpoch3,
  levelStars,
  onSelectLevel,
  onBackToMenu,
}) => {
  const [selectedPreview, setSelectedPreview] = useState<CampaignLevelConfig | null>(null);
  const [activeEpoch, setActiveEpoch] = useState<1 | 2 | 3>(1);

  const totalStars = Object.values(levelStars).reduce((sum, s) => sum + s, 0);

  // Группировка по главам и эпохам
  const chaptersEpoch1 = [
    { name: 'Глава 1: Зеленые луга', range: [1, 8], color: 'from-emerald-950/60 to-emerald-900/30', maxLvl: 30 },
    { name: 'Глава 2: Пустынные каньоны', range: [9, 16], color: 'from-amber-950/60 to-amber-900/30', maxLvl: 30 },
    { name: 'Глава 3: Ледяные пустоши', range: [17, 24], color: 'from-sky-950/60 to-sky-900/30', maxLvl: 30 },
    { name: 'Глава 4: Лавовые пики', range: [25, 30], color: 'from-rose-950/60 to-rose-900/30', maxLvl: 30 },
  ];

  const chaptersEpoch2 = [
    { name: 'Глава 5: Индустриальная пустошь', range: [31, 45], color: 'from-orange-950/60 to-slate-900/60', maxLvl: 45 },
    { name: 'Глава 6: Неоновая цитадель', range: [46, 60], color: 'from-cyan-950/60 to-indigo-950/60', maxLvl: 60 },
  ];

  const chaptersEpoch3 = [
    { name: 'Глава 7: Орбитальная платформа', range: [61, 80], color: 'from-sky-950/70 to-slate-900/70', maxLvl: 80 },
    { name: 'Глава 8: Квантовая бездна', range: [81, 100], color: 'from-rose-950/70 to-indigo-950/70', maxLvl: 100 },
  ];

  const visibleChapters =
    activeEpoch === 1 ? chaptersEpoch1 : activeEpoch === 2 ? chaptersEpoch2 : chaptersEpoch3;

  return (
    <div className="fixed inset-0 z-30 bg-slate-950 text-slate-100 flex flex-col overflow-hidden">
      {/* Шапка кампании */}
      <div
        className="px-4 pb-3 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between shadow-lg"
        style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)' }}
      >
        <button
          onClick={() => {
            soundManager.playClick();
            onBackToMenu();
          }}
          className="flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 transition active:scale-95 whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Меню</span>
        </button>

        <div className="text-center">
          <h2 className="text-sm font-bold text-white tracking-wide">Карта Кампании</h2>
          <span className="text-[11px] text-slate-400">100 тактических уровней</span>
        </div>

        {/* Звезды (чистая типографика без капсулы) */}
        <div className="flex items-center gap-1.5 text-amber-300 text-xs font-bold tabular-nums whitespace-nowrap shrink-0">
          <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
          <span>{totalStars} / 300</span>
        </div>
      </div>

      {/* Переключатель 3 Эпох */}
      <div className="px-4 pt-3 pb-1 max-w-3xl mx-auto w-full">
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800">
          <button
            onClick={() => {
              soundManager.playClick();
              setActiveEpoch(1);
            }}
            className={`min-h-[44px] py-2 px-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1 whitespace-nowrap ${
              activeEpoch === 1
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>Эпоха I</span>
            <span className="text-[10px] opacity-80 tabular-nums">1–30</span>
          </button>

          <button
            onClick={() => {
              soundManager.playClick();
              setActiveEpoch(2);
            }}
            className={`min-h-[44px] py-2 px-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1 whitespace-nowrap ${
              activeEpoch === 2
                ? 'bg-gradient-to-r from-cyan-600 to-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
            <span>Эпоха II</span>
            <span className="text-[10px] opacity-80 tabular-nums">31–60</span>
          </button>

          <button
            onClick={() => {
              soundManager.playClick();
              setActiveEpoch(3);
            }}
            className={`min-h-[44px] py-2 px-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1 whitespace-nowrap ${
              activeEpoch === 3
                ? 'bg-gradient-to-r from-rose-600 to-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Rocket className="w-3.5 h-3.5 text-rose-300 shrink-0" />
            <span>Эпоха III</span>
            <span className="text-[10px] opacity-80 tabular-nums">61–100</span>
          </button>
        </div>
      </div>

      {/* Список глав и уровней */}
      <div
        className="flex-1 overflow-y-auto px-4 pt-3 space-y-5 max-w-3xl mx-auto w-full"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 48px)' }}
      >
        {visibleChapters.map(chap => {
          const chapterLevels = CAMPAIGN_LEVELS.filter(
            lvl => lvl.id >= chap.range[0] && lvl.id <= chap.range[1]
          );

          return (
            <div
              key={chap.name}
              className={`rounded-2xl border border-slate-800 bg-gradient-to-br ${chap.color} p-4 shadow-xl`}
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold tracking-wide text-slate-200">
                  {chap.name}
                </h3>
                <span className="text-[11px] text-slate-400 font-medium tabular-nums whitespace-nowrap">
                  ур. {chap.range[0]}–{chap.range[1]} · предел {chap.maxLvl}
                </span>
              </div>

              <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
                {chapterLevels.map(level => {
                  const isUnlocked =
                    level.id <= 30
                      ? level.id <= unlockedLevel
                      : level.id <= 60
                      ? level.id <= unlockedLevelEpoch2
                      : level.id <= unlockedLevelEpoch3;
                  const stars = levelStars[level.id] || 0;

                  return (
                    <button
                      key={level.id}
                      disabled={!isUnlocked}
                      onClick={() => {
                        soundManager.playClick();
                        setSelectedPreview(level);
                      }}
                      className={`relative flex flex-col items-center justify-center p-2.5 rounded-xl border transition-all active:scale-95 min-h-[58px] ${
                        !isUnlocked
                          ? 'bg-slate-900/40 border-slate-800/60 opacity-50 cursor-not-allowed'
                          : level.isBoss
                          ? 'bg-rose-950/50 border-rose-600/70 shadow-lg shadow-rose-900/20 hover:border-rose-500'
                          : activeEpoch === 3
                          ? 'bg-slate-900/85 border-rose-800/50 hover:border-rose-400 shadow-md'
                          : activeEpoch === 2
                          ? 'bg-slate-900/85 border-cyan-800/60 hover:border-cyan-400 shadow-md'
                          : 'bg-slate-900/80 border-slate-700/80 hover:border-blue-500/80 shadow-md'
                      }`}
                    >
                      {/* Номер уровня или замок */}
                      <div className="flex items-center gap-1 tabular-nums">
                        {!isUnlocked ? (
                          <Lock className="w-4 h-4 text-slate-500" />
                        ) : level.isBoss ? (
                          <div className="flex items-center gap-1">
                            <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                            <span className="text-xs font-black text-rose-200">{level.id}</span>
                          </div>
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
                        <span className="text-[9px] font-bold text-rose-300 mt-0.5">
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
                <div className="text-[11px] font-semibold text-blue-400 tabular-nums">
                  Уровень {selectedPreview.id} · Эпоха {selectedPreview.epoch ?? 1}
                  {selectedPreview.isBoss ? ' · Босс' : ''}
                </div>
                <h3 className="text-base font-extrabold text-white mt-0.5">
                  {selectedPreview.name}
                </h3>
              </div>
              <button
                onClick={() => setSelectedPreview(null)}
                className="text-slate-400 hover:text-white min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg"
              >
                ✕
              </button>
            </div>

            <p className="mt-3 text-xs text-slate-300 leading-relaxed">
              {selectedPreview.description}
            </p>

            {(selectedPreview.epoch === 2 || selectedPreview.epoch === 3) && (
              <div className="mt-3 text-[11px] text-slate-300 bg-slate-800/50 border border-slate-700/60 rounded-xl px-3 py-2 tabular-nums">
                {selectedPreview.epoch === 3
                  ? `Предел уровня: ${selectedPreview.maxTowerLevel ?? 100} · Ракеты, Лазеры, Мины и авангард 3 HP`
                  : `Предел уровня: ${selectedPreview.maxTowerLevel ?? 60} · ДОТ, Пушки с минами, Башни Тесла`}
              </div>
            )}

            {/* Задачи на звезды */}
            <div className="mt-4 p-3 rounded-xl bg-slate-800/60 border border-slate-700/50 space-y-1.5 text-xs">
              <div className="font-semibold text-slate-400 text-[11px] mb-1">Условия звезд:</div>
              <div className="flex items-center gap-2 text-slate-200">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />
                <span>1★ Захватить все вражеские башни</span>
              </div>
              <div className="flex items-center gap-2 text-slate-200">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />
                <span>2★ Победить быстрее {selectedPreview.timeLimit2Stars} сек</span>
              </div>
              <div className="flex items-center gap-2 text-slate-200">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />
                <span>3★ Не потерять ни одной своей башни</span>
              </div>
            </div>

            {/* Кнопка В бой */}
            <button
              onClick={() => {
                soundManager.playClick();
                onSelectLevel(selectedPreview);
              }}
              className="mt-5 w-full min-h-[48px] py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:scale-95 text-white font-bold text-sm shadow-xl flex items-center justify-center gap-2 transition"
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
