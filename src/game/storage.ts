import { Achievement, GameSettings } from './types';

export interface StorageData {
  unlockedLevel: number;
  unlockedLevelEpoch2: number;
  unlockedLevelEpoch3: number;
  levelStars: Record<number, number>;
  settings: GameSettings;
  stats: {
    totalBattles: number;
    victories: number;
    towersCaptured: number;
    soldiersSent: number;
    soldiersLost: number;
  };
  achievements: Record<string, { unlocked: boolean; progress: number }>;
}

const STORAGE_KEY = 'tower_conquest_save_v1';

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first_win',
    title: 'Первая победа',
    description: 'Одержите победу в любой битве',
    icon: '🏆',
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'campaign_start',
    title: 'Начало пути',
    description: 'Пройдите первые 5 уровней кампании',
    icon: '🗺️',
    unlocked: false,
    progress: 0,
    maxProgress: 5,
  },
  {
    id: 'boss_slayer_1',
    title: 'Победитель Огня',
    description: 'Одолейте Огненного Лорда на 10 уровне',
    icon: '🔥',
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'boss_slayer_2',
    title: 'Покоритель Льда',
    description: 'Победите Ледяного Владыку на 20 уровне',
    icon: '❄️',
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'campaign_champion',
    title: 'Император Башен',
    description: 'Пройдите все 30 уровней Эпохи I',
    icon: '👑',
    unlocked: false,
    progress: 0,
    maxProgress: 30,
  },
  {
    id: 'boss_slayer_3',
    title: 'Железный маршал',
    description: 'Одолейте Железного Генерала на 45 уровне',
    icon: '⚙️',
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'epoch2_champion',
    title: 'Повелитель Молний',
    description: 'Одолейте Повелителя Молний на 60 уровне',
    icon: '⚡',
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'tesla_tower',
    title: 'Владыка Теслы',
    description: 'Прокачайте башню до 53+ уровня (Башня Тесла)',
    icon: '🗼',
    unlocked: false,
    progress: 0,
    maxProgress: 53,
  },
  {
    id: 'boss_slayer_4',
    title: 'Ракетный шторм',
    description: 'Одолейте Командующего Орбитой на 80 уровне',
    icon: '🚀',
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'epoch3_champion',
    title: 'Абсолютный Император',
    description: 'Одолейте Квантового Императора на 100 уровне',
    icon: '🌌',
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'laser_obelisk',
    title: 'Повелитель Лазера',
    description: 'Прокачайте башню до 80+ уровня (Лазерный обелиск)',
    icon: '🔴',
    unlocked: false,
    progress: 0,
    maxProgress: 80,
  },
  {
    id: 'tower_lvl_30',
    title: 'Великая Цитадель',
    description: 'Прокачайте башню до максимального 30 уровня',
    icon: '🏰',
    unlocked: false,
    progress: 0,
    maxProgress: 30,
  },
  {
    id: 'conqueror_50',
    title: 'Завоеватель',
    description: 'Захватите 50 башен за всё время',
    icon: '🚩',
    unlocked: false,
    progress: 0,
    maxProgress: 50,
  },
  {
    id: 'iron_general',
    title: 'Генерал Армий',
    description: 'Отправьте в бой 1000 солдат',
    icon: '⚔️',
    unlocked: false,
    progress: 0,
    maxProgress: 1000,
  },
  {
    id: 'flawless_win',
    title: 'Без потерь',
    description: 'Победите на карте, не потеряв ни одной своей башни (3 звезды)',
    icon: '⭐',
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'star_collector_50',
    title: 'Звездный маршал',
    description: 'Соберите 50 звезд в кампании',
    icon: '✨',
    unlocked: false,
    progress: 0,
    maxProgress: 50,
  },
  {
    id: 'speed_demon',
    title: 'Блицкриг',
    description: 'Победите на любой карте быстрее 25 секунд',
    icon: '⚡',
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'expert_victor',
    title: 'Мастер Стратегии',
    description: 'Победите бота на уровне сложности Эксперт',
    icon: '🧠',
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
];

const DEFAULT_SETTINGS: GameSettings = {
  soundEnabled: true,
  musicEnabled: true,
  vibrationEnabled: true,
  gameSpeed: 1,
  showDefenseRadius: true,
};

export function loadGameData(): StorageData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        unlockedLevel: Math.max(1, parsed.unlockedLevel || 1),
        unlockedLevelEpoch2: Math.max(31, parsed.unlockedLevelEpoch2 || 31),
        unlockedLevelEpoch3: Math.max(61, parsed.unlockedLevelEpoch3 || 61),
        levelStars: parsed.levelStars || {},
        settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
        stats: {
          totalBattles: parsed.stats?.totalBattles || 0,
          victories: parsed.stats?.victories || 0,
          towersCaptured: parsed.stats?.towersCaptured || 0,
          soldiersSent: parsed.stats?.soldiersSent || 0,
          soldiersLost: parsed.stats?.soldiersLost || 0,
        },
        achievements: parsed.achievements || {},
      };
    }
  } catch {
    // LocalStorage inaccessible
  }

  return {
    unlockedLevel: 1,
    unlockedLevelEpoch2: 31,
    unlockedLevelEpoch3: 61,
    levelStars: {},
    settings: DEFAULT_SETTINGS,
    stats: {
      totalBattles: 0,
      victories: 0,
      towersCaptured: 0,
      soldiersSent: 0,
      soldiersLost: 0,
    },
    achievements: {},
  };
}

export function saveGameData(data: StorageData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota errors
  }
}
