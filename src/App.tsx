/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GameEngine } from './game/engine';
import { GameRenderer } from './game/renderer';
import { CAMPAIGN_LEVELS } from './game/campaignLevels';
import { CampaignLevelConfig, LevelResult, GameSettings } from './game/types';
import { GAME_CONFIG } from './game/gameConfig';
import { loadGameData, saveGameData, INITIAL_ACHIEVEMENTS } from './game/storage';
import { soundManager } from './game/audio';

import { GameHUD } from './components/GameHUD';
import { CampaignScreen } from './components/CampaignScreen';
import { QuickGameModal } from './components/QuickGameModal';
import { VictoryModal } from './components/VictoryModal';
import { DefeatModal } from './components/DefeatModal';
import { PauseModal } from './components/PauseModal';
import { SettingsModal } from './components/SettingsModal';
import { AchievementsModal } from './components/AchievementsModal';
import { RulesGuideModal } from './components/RulesGuideModal';
import { PWAInstallButton } from './components/PWAInstallButton';

import {
  Play,
  Swords,
  Award,
  Settings as SettingsIcon,
  BookOpen,
  Star,
  Castle,
} from 'lucide-react';

type ScreenState = 'menu' | 'campaign' | 'game';

export default function App() {
  const [screen, setScreen] = useState<ScreenState>('menu');
  const [gameData, setGameData] = useState(() => loadGameData());
  const [gameKey, setGameKey] = useState(0);

  // Game Engine & Level State
  const [currentLevel, setCurrentLevel] = useState<CampaignLevelConfig>(CAMPAIGN_LEVELS[0]);
  const [isPaused, setIsPaused] = useState(false);
  const [gameSpeed, setGameSpeed] = useState(1);
  const [sendRatio, setSendRatio] = useState<number>(GAME_CONFIG.DEFAULT_SEND_RATIO);
  const [selectedTowerCount, setSelectedTowerCount] = useState(0);
  const [timeElapsed, setTimeElapsed] = useState(0);

  // Modals
  const [showQuickGameModal, setShowQuickGameModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showAchievementsModal, setShowAchievementsModal] = useState(false);
  const [showRulesModal, setShowRulesModal] = useState(false);
  const [victoryResult, setVictoryResult] = useState<LevelResult | null>(null);
  const [defeatResult, setDefeatResult] = useState<LevelResult | null>(null);

  // References
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const rendererRef = useRef<GameRenderer | null>(null);
  const isDraggingRef = useRef(false);

  // Initialize Sound settings from storage
  useEffect(() => {
    soundManager.setSoundEnabled(gameData.settings.soundEnabled);
    soundManager.setMusicEnabled(gameData.settings.musicEnabled);
    soundManager.setVibrationEnabled(gameData.settings.vibrationEnabled);
  }, [gameData.settings]);

  // First user interaction unlocks AudioContext for iOS Safari / Standalone PWA
  useEffect(() => {
    const handleGesture = () => {
      soundManager.initOnUserGesture();
      if (soundManager.isAudioRunning()) {
        window.removeEventListener('pointerdown', handleGesture, true);
        window.removeEventListener('touchstart', handleGesture, true);
        window.removeEventListener('touchend', handleGesture, true);
        window.removeEventListener('click', handleGesture, true);
      }
    };

    window.addEventListener('pointerdown', handleGesture, { passive: true, capture: true });
    window.addEventListener('touchstart', handleGesture, { passive: true, capture: true });
    window.addEventListener('touchend', handleGesture, { passive: true, capture: true });
    window.addEventListener('click', handleGesture, { passive: true, capture: true });

    return () => {
      window.removeEventListener('pointerdown', handleGesture, true);
      window.removeEventListener('touchstart', handleGesture, true);
      window.removeEventListener('touchend', handleGesture, true);
      window.removeEventListener('click', handleGesture, true);
    };
  }, []);

  // Save game data to localStorage whenever it changes
  const updateGameData = useCallback((updater: (prev: typeof gameData) => typeof gameData) => {
    setGameData(prev => {
      const next = updater(prev);
      saveGameData(next);
      return next;
    });
  }, []);

  // Check and unlock achievements
  const evaluateAchievements = useCallback(
    (level: CampaignLevelConfig, result: LevelResult) => {
      updateGameData(prev => {
        const nextAchievements = { ...prev.achievements };
        const stats = { ...prev.stats };

        stats.totalBattles += 1;
        stats.soldiersSent += result.soldiersSent;
        stats.soldiersLost += result.soldiersLost;
        stats.towersCaptured += result.towersCaptured;
        if (result.won) stats.victories += 1;

        const checkUnlock = (id: string, progress: number, max: number) => {
          const current = nextAchievements[id] || { unlocked: false, progress: 0 };
          const newProg = Math.min(max, Math.max(current.progress, progress));
          const isUnlocked = current.unlocked || newProg >= max;
          nextAchievements[id] = { unlocked: isUnlocked, progress: newProg };
        };

        if (result.won) {
          checkUnlock('first_win', 1, 1);
          if (level.id <= 30) {
            checkUnlock('campaign_start', level.id, 5);
          }
          if (level.id === 10) checkUnlock('boss_slayer_1', 1, 1);
          if (level.id === 20) checkUnlock('boss_slayer_2', 1, 1);
          if (level.id === 30) checkUnlock('campaign_champion', 30, 30);
          if (level.id === 45) checkUnlock('boss_slayer_3', 1, 1);
          if (level.id === 60) checkUnlock('epoch2_champion', 1, 1);
          if (level.id === 80) checkUnlock('boss_slayer_4', 1, 1);
          if (level.id === 100) checkUnlock('epoch3_champion', 1, 1);
          if (!result.lostAnyTower) checkUnlock('flawless_win', 1, 1);
          if (result.timeElapsed < 25) checkUnlock('speed_demon', 1, 1);
          if (level.difficulty === 'expert') checkUnlock('expert_victor', 1, 1);
        }

        checkUnlock('conqueror_50', stats.towersCaptured, 50);
        checkUnlock('iron_general', stats.soldiersSent, 1000);

        const totalStars = Object.values(prev.levelStars).reduce((sum, s) => sum + s, 0) + (result.won ? result.stars : 0);
        checkUnlock('star_collector_50', totalStars, 50);

        return {
          ...prev,
          stats,
          achievements: nextAchievements,
        };
      });
    },
    [updateGameData]
  );

  // Start a level
  const startLevel = useCallback(
    (level: CampaignLevelConfig) => {
      soundManager.initOnUserGesture();
      setCurrentLevel(level);
      setIsPaused(false);
      setVictoryResult(null);
      setDefeatResult(null);
      setSelectedTowerCount(0);
      setTimeElapsed(0);
      isDraggingRef.current = false;

      const engine = new GameEngine(
        level,
        {
          onLevelComplete: result => {
            if (result.won) {
              setVictoryResult(result);
              // Update level stars and unlock next level if campaign
              updateGameData(prev => {
                const prevStars = prev.levelStars[level.id] || 0;
                const newStars = Math.max(prevStars, result.stars);
                const nextUnlocked =
                  level.id < 30 ? Math.max(prev.unlockedLevel, level.id + 1) : prev.unlockedLevel;
                const nextUnlockedEpoch2 =
                  level.id >= 31 && level.id < 60
                    ? Math.max(prev.unlockedLevelEpoch2, level.id + 1)
                    : prev.unlockedLevelEpoch2;
                const nextUnlockedEpoch3 =
                  level.id >= 61 && level.id < 100
                    ? Math.max(prev.unlockedLevelEpoch3, level.id + 1)
                    : prev.unlockedLevelEpoch3;
                return {
                  ...prev,
                  unlockedLevel: nextUnlocked,
                  unlockedLevelEpoch2: nextUnlockedEpoch2,
                  unlockedLevelEpoch3: nextUnlockedEpoch3,
                  levelStars: {
                    ...prev.levelStars,
                    [level.id]: newStars,
                  },
                };
              });
            } else {
              setDefeatResult(result);
            }
            evaluateAchievements(level, result);
          },
          onTowerCaptured: () => {},
          onTowerLevelUp: tower => {
            if (tower.owner === 'player') {
              if (tower.level >= 80) {
                updateGameData(prev => ({
                  ...prev,
                  achievements: {
                    ...prev.achievements,
                    tower_lvl_30: { unlocked: true, progress: 30 },
                    tesla_tower: { unlocked: true, progress: 53 },
                    laser_obelisk: { unlocked: true, progress: 80 },
                  },
                }));
              } else if (tower.level >= 53) {
                updateGameData(prev => ({
                  ...prev,
                  achievements: {
                    ...prev.achievements,
                    tower_lvl_30: { unlocked: true, progress: 30 },
                    tesla_tower: { unlocked: true, progress: 53 },
                  },
                }));
              } else if (tower.level >= GAME_CONFIG.MAX_TOWER_LEVEL) {
                updateGameData(prev => ({
                  ...prev,
                  achievements: {
                    ...prev.achievements,
                    tower_lvl_30: { unlocked: true, progress: 30 },
                  },
                }));
              }
            }
          },
        },
        gameSpeed
      );

      engineRef.current = engine;
      setGameKey(k => k + 1);
      setScreen('game');
    },
    [gameSpeed, updateGameData, evaluateAchievements]
  );

  // Setup Canvas & Game Loop
  useEffect(() => {
    if (screen !== 'game' || !canvasRef.current || !engineRef.current) return;

    const canvas = canvasRef.current;
    const engine = engineRef.current;
    const renderer = new GameRenderer(canvas, engine);
    renderer.showDefenseRadius = gameData.settings.showDefenseRadius;
    rendererRef.current = renderer;

    let animationFrameId: number;
    let lastTime = performance.now();
    let accumulatedTime = 0;
    const simStep = 1 / GAME_CONFIG.SIMULATION_FPS;

    // Отрисовываем первый кадр сразу
    renderer.render();

    const gameLoop = (currentTime: number) => {
      const activeEngine = engineRef.current;
      if (!activeEngine) return;

      const frameDelta = Math.min(0.1, (currentTime - lastTime) / 1000);
      lastTime = currentTime;

      accumulatedTime += frameDelta;
      while (accumulatedTime >= simStep) {
        activeEngine.update(simStep);
        accumulatedTime -= simStep;
      }

      setTimeElapsed(activeEngine.timeElapsed);
      setSelectedTowerCount(activeEngine.selectedTowerIds.size);

      renderer.setEngine(activeEngine);
      renderer.render();
      animationFrameId = requestAnimationFrame(gameLoop);
    };

    animationFrameId = requestAnimationFrame(gameLoop);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [screen, gameKey, gameData.settings.showDefenseRadius]);

  // Pointer / Touch Drag Controls
  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    const engine = engineRef.current;
    const renderer = rendererRef.current;
    if (!engine || !renderer || engine.isPaused || engine.isGameOver) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const clientX = e.clientX - rect.left;
    const clientY = e.clientY - rect.top;

    const virtual = renderer.screenToVirtual(clientX, clientY);
    const touchedTower = renderer.findTowerAt(virtual.x, virtual.y);

    if (touchedTower && touchedTower.owner === 'player') {
      isDraggingRef.current = true;
      engine.selectedTowerIds.clear();
      engine.selectedTowerIds.add(touchedTower.id);
      engine.dragCurrentPos = { x: virtual.x, y: virtual.y };
      soundManager.vibrate(10);
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  }, []);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDraggingRef.current) return;
    const engine = engineRef.current;
    const renderer = rendererRef.current;
    if (!engine || !renderer) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const clientX = e.clientX - rect.left;
    const clientY = e.clientY - rect.top;

    const virtual = renderer.screenToVirtual(clientX, clientY);
    engine.dragCurrentPos = { x: virtual.x, y: virtual.y };

    // Проверяем протягивание через другие свои башни (Массовая отправка)
    const towerUnderPointer = renderer.findTowerAt(virtual.x, virtual.y);
    if (
      towerUnderPointer &&
      towerUnderPointer.owner === 'player' &&
      !engine.selectedTowerIds.has(towerUnderPointer.id)
    ) {
      engine.selectedTowerIds.add(towerUnderPointer.id);
      soundManager.vibrate(15);
    }
  }, []);

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      soundManager.initOnUserGesture();
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;

      const engine = engineRef.current;
      const renderer = rendererRef.current;
      if (!engine || !renderer) return;

      const rect = e.currentTarget.getBoundingClientRect();
      const clientX = e.clientX - rect.left;
      const clientY = e.clientY - rect.top;

      const virtual = renderer.screenToVirtual(clientX, clientY);
      const targetTower = renderer.findTowerAt(virtual.x, virtual.y);

      if (targetTower && engine.selectedTowerIds.size > 0) {
        // Отправка солдат из всех выбранных башен
        const fromIds = Array.from(engine.selectedTowerIds);
        engine.sendTroops(fromIds, targetTower.id, sendRatio, 'player');
      }

      engine.selectedTowerIds.clear();
      engine.dragCurrentPos = null;

      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Safe pointer release
      }
    },
    [sendRatio]
  );

  const togglePause = useCallback(() => {
    if (!engineRef.current) return;
    engineRef.current.isPaused = !engineRef.current.isPaused;
    setIsPaused(engineRef.current.isPaused);
  }, []);

  const toggleSpeed = useCallback(() => {
    const nextSpeed = gameSpeed === 1 ? 2 : 1;
    setGameSpeed(nextSpeed);
    if (engineRef.current) {
      engineRef.current.gameSpeed = nextSpeed;
    }
  }, [gameSpeed]);

  const restartCurrentLevel = useCallback(() => {
    setVictoryResult(null);
    setDefeatResult(null);
    setIsPaused(false);
    startLevel(currentLevel);
  }, [startLevel, currentLevel]);

  const goToNextLevel = useCallback(() => {
    setVictoryResult(null);
    setDefeatResult(null);
    setIsPaused(false);
    const nextId = currentLevel.id + 1;
    const nextLvl = CAMPAIGN_LEVELS.find(l => l.id === nextId);
    if (nextLvl) {
      startLevel(nextLvl);
    } else {
      setScreen('campaign');
    }
  }, [currentLevel, startLevel]);

  // Achievements list for modal
  const achievementsList = INITIAL_ACHIEVEMENTS.map(ach => {
    const saved = gameData.achievements[ach.id];
    return {
      ...ach,
      unlocked: saved ? saved.unlocked : false,
      progress: saved ? saved.progress : 0,
    };
  });

  const totalStarsCount = Object.values(gameData.levelStars).reduce((sum, s) => sum + s, 0);

  return (
    <div className="fixed inset-0 bg-slate-950 text-slate-100 flex flex-col select-none overflow-hidden touch-none">
      {/* ===================== ЭКРАН 1: ГЛАВНОЕ МЕНЮ ===================== */}
      {screen === 'menu' && (
        <div
          className="flex-1 flex flex-col justify-between items-center px-4 max-w-md mx-auto w-full z-10"
          style={{
            paddingTop: 'calc(env(safe-area-inset-top, 0px) + 16px)',
            paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 20px)',
          }}
        >
          {/* Верхняя панель: установка PWA и звезды */}
          <div className="w-full flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-amber-300 text-xs font-bold tabular-nums">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span>{totalStarsCount} / 300 звёзд</span>
            </div>

            <PWAInstallButton />
          </div>

          {/* Логотип и брендинг */}
          <div className="text-center my-auto flex flex-col items-center">
            <div className="relative mb-3">
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-blue-700 via-indigo-600 to-rose-500 p-0.5 shadow-2xl shadow-blue-500/30">
                <div className="w-full h-full bg-slate-950 rounded-[22px] flex items-center justify-center">
                  <Castle className="w-10 h-10 text-sky-400" />
                </div>
              </div>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-sky-200 to-blue-400 tracking-tight">
              TOWER CONQUEST
            </h1>
            <p className="text-xs font-medium text-slate-400 mt-1 max-w-xs">
              3 эпохи, мины, башни Тесла, ракеты, лазеры и 100 уровней кампании
            </p>
          </div>

          {/* Основные кнопки меню */}
          <div className="w-full space-y-3">
            {/* Кнопка "Кампания" */}
            <button
              onClick={() => {
                soundManager.playClick();
                setScreen('campaign');
              }}
              className="w-full min-h-[52px] py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:scale-95 text-white font-black text-base shadow-xl shadow-blue-600/30 flex items-center justify-center gap-2.5 transition"
            >
              <Play className="w-5 h-5 fill-white" />
              <span>Кампания (100 карт)</span>
            </button>

            {/* Быстрая игра */}
            <button
              onClick={() => {
                soundManager.playClick();
                setShowQuickGameModal(true);
              }}
              className="w-full py-3.5 rounded-2xl bg-slate-800/90 hover:bg-slate-700/90 active:scale-95 text-slate-200 font-bold text-sm border border-slate-700/80 flex items-center justify-center gap-2 transition shadow-lg"
            >
              <Swords className="w-4 h-4 text-amber-400" />
              <span>Быстрая игра</span>
            </button>

            {/* Второстепенные кнопки */}
            <div className="grid grid-cols-3 gap-2 pt-1">
              <button
                onClick={() => {
                  soundManager.playClick();
                  setShowAchievementsModal(true);
                }}
                className="py-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 active:scale-95 text-slate-300 font-semibold text-xs border border-slate-800 flex flex-col items-center gap-1 transition"
              >
                <Award className="w-4 h-4 text-amber-400" />
                <span>Награды</span>
              </button>

              <button
                onClick={() => {
                  soundManager.playClick();
                  setShowRulesModal(true);
                }}
                className="py-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 active:scale-95 text-slate-300 font-semibold text-xs border border-slate-800 flex flex-col items-center gap-1 transition"
              >
                <BookOpen className="w-4 h-4 text-blue-400" />
                <span>Правила</span>
              </button>

              <button
                onClick={() => {
                  soundManager.playClick();
                  setShowSettingsModal(true);
                }}
                className="py-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 active:scale-95 text-slate-300 font-semibold text-xs border border-slate-800 flex flex-col items-center gap-1 transition"
              >
                <SettingsIcon className="w-4 h-4 text-slate-400" />
                <span>Опции</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================== ЭКРАН 2: ВЫБОР УРОВНЕЙ КАМПАНИИ ===================== */}
      {screen === 'campaign' && (
        <CampaignScreen
          unlockedLevel={gameData.unlockedLevel}
          unlockedLevelEpoch2={gameData.unlockedLevelEpoch2}
          unlockedLevelEpoch3={gameData.unlockedLevelEpoch3}
          levelStars={gameData.levelStars}
          onSelectLevel={startLevel}
          onBackToMenu={() => setScreen('menu')}
        />
      )}

      {/* ===================== ЭКРАН 3: ИГРОВОЕ ПОЛЕ (CANVAS) ===================== */}
      {screen === 'game' && engineRef.current && (
        <div className="relative w-full h-full flex flex-col">
          {/* Верхний и нижний HUD (включая полоску силы) */}
          <GameHUD
            engine={engineRef.current}
            timeElapsed={timeElapsed}
            gameSpeed={gameSpeed}
            isPaused={isPaused}
            sendRatio={sendRatio}
            selectedTowerCount={selectedTowerCount}
            onTogglePause={togglePause}
            onRestart={restartCurrentLevel}
            onToggleSpeed={toggleSpeed}
            onChangeSendRatio={setSendRatio}
            levelName={currentLevel.name}
            isBoss={currentLevel.isBoss}
          />

          {/* Игровой холст (Canvas) */}
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="w-full h-full block touch-none cursor-crosshair"
          />
        </div>
      )}

      {/* ===================== МОДАЛЬНЫЕ ОКНА ===================== */}
      {victoryResult && (
        <VictoryModal
          result={victoryResult}
          timeLimit2Stars={currentLevel.timeLimit2Stars}
          hasNextLevel={currentLevel.id < 100}
          onNextLevel={goToNextLevel}
          onRestart={restartCurrentLevel}
          onToMenu={() => {
            setVictoryResult(null);
            setDefeatResult(null);
            setIsPaused(false);
            setScreen(currentLevel.id <= 100 ? 'campaign' : 'menu');
          }}
        />
      )}

      {defeatResult && (
        <DefeatModal
          onRestart={restartCurrentLevel}
          onToMenu={() => {
            setVictoryResult(null);
            setDefeatResult(null);
            setIsPaused(false);
            setScreen(currentLevel.id <= 100 ? 'campaign' : 'menu');
          }}
        />
      )}

      {isPaused && (
        <PauseModal
          settings={gameData.settings}
          onResume={togglePause}
          onRestart={restartCurrentLevel}
          onToMenu={() => {
            setIsPaused(false);
            setScreen(currentLevel.id <= 100 ? 'campaign' : 'menu');
          }}
          onOpenSettings={() => setShowSettingsModal(true)}
          onToggleSound={() => {
            updateGameData(prev => ({
              ...prev,
              settings: { ...prev.settings, soundEnabled: !prev.settings.soundEnabled },
            }));
          }}
          onToggleMusic={() => {
            updateGameData(prev => ({
              ...prev,
              settings: { ...prev.settings, musicEnabled: !prev.settings.musicEnabled },
            }));
          }}
        />
      )}

      {showQuickGameModal && (
        <QuickGameModal
          onStartGame={level => {
            setShowQuickGameModal(false);
            startLevel(level);
          }}
          onClose={() => setShowQuickGameModal(false)}
        />
      )}

      {showSettingsModal && (
        <SettingsModal
          settings={gameData.settings}
          onUpdateSettings={newSettings => {
            updateGameData(prev => ({
              ...prev,
              settings: { ...prev.settings, ...newSettings },
            }));
          }}
          onResetProgress={() => {
            updateGameData(prev => ({
              ...prev,
              unlockedLevel: 1,
              unlockedLevelEpoch2: 31,
              unlockedLevelEpoch3: 61,
              levelStars: {},
              stats: {
                totalBattles: 0,
                victories: 0,
                towersCaptured: 0,
                soldiersSent: 0,
                soldiersLost: 0,
              },
            }));
          }}
          onClose={() => setShowSettingsModal(false)}
        />
      )}

      {showAchievementsModal && (
        <AchievementsModal
          achievements={achievementsList}
          onClose={() => setShowAchievementsModal(false)}
        />
      )}

      {showRulesModal && <RulesGuideModal onClose={() => setShowRulesModal(false)} />}
    </div>
  );
}
