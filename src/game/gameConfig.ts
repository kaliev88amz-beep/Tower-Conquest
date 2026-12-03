import { TowerTierDef, OwnerId, Difficulty } from './types';

/**
 * =========================================================================
 * ЕДИНЫЙ КОНФИГУРАЦИОННЫЙ ФАЙЛ БАЛАНСА И ПРАВИЛ TOWER CONQUEST
 * Все игровые константы, формулы, параметры ботов и ярусов вынесены сюда.
 * =========================================================================
 */

export const GAME_CONFIG = {
  // --- Шаг симуляции ---
  SIMULATION_FPS: 30, // 30 тиков в секунду (фиксированный шаг dt = 0.0333с)

  // --- Скорость перемещения солдат (пикселей в секунду в координатной сетке 1000x1000) ---
  SOLDIER_SPEED: 125,
  SOLDIER_SPAWN_INTERVAL: 0.1, // задержка между выходом солдат из одной колонны (секунды)

  // --- Формулы производства и вместимости башен ---
  // Производство: production = BASE_PRODUCTION + PRODUCTION_PER_LEVEL * level
  BASE_PRODUCTION: 0.5,
  PRODUCTION_PER_LEVEL: 0.15,

  // Вместимость: capacity = BASE_CAPACITY + CAPACITY_PER_LEVEL * level
  BASE_CAPACITY: 10,
  CAPACITY_PER_LEVEL: 5,

  // Скорость убывания лишних солдат при превышении вместимости (солдат / сек)
  EXCESS_DECAY_RATE: 1.0,

  // Максимальный уровень башни
  MAX_TOWER_LEVEL: 30,

  // Формула уровня башни после захвата: Math.max(1, 1 + Math.floor(prevLevel / 3))
  CAPTURED_LEVEL_DIVISOR: 3,

  // Модификаторы особых типов башен
  SPECIAL_TOWERS: {
    standard: {
      productionMultiplier: 1.0,
      capacityMultiplier: 1.0,
    },
    forge: {
      // Башня-кузница: ускоренное производство
      productionMultiplier: 1.8,
      capacityMultiplier: 1.0,
    },
    wall: {
      // Башня-стена: увеличенная вместимость, без производства
      productionMultiplier: 0.0,
      capacityMultiplier: 2.5,
    },
    treasure: {
      // Сокровищница: нейтральная с большим начальным гарнизоном и бонусом
      productionMultiplier: 1.0,
      capacityMultiplier: 1.2,
    },
  },

  // Доли отправки гарнизона (переключатель 25% / 50% / 100%)
  SEND_RATIOS: [0.25, 0.5, 1.0] as const,
  DEFAULT_SEND_RATIO: 0.5,

  // --- Настройки владельцев (цвета, формы значков для дальтонизма) ---
  OWNERS: {
    player: {
      id: 'player' as OwnerId,
      name: 'Игрок',
      color: '#3b82f6', // Синий
      darkColor: '#1d4ed8',
      lightColor: '#93c5fd',
      glowColor: 'rgba(59, 130, 246, 0.4)',
      symbol: 'shield', // Форма для распознавания: Щит
      symbolText: '🛡️',
    },
    bot1: {
      id: 'bot1' as OwnerId,
      name: 'Красный легион',
      color: '#ef4444', // Красный
      darkColor: '#b91c1c',
      lightColor: '#fca5a5',
      glowColor: 'rgba(239, 68, 68, 0.4)',
      symbol: 'swords', // Форма: Мечи
      symbolText: '⚔️',
    },
    bot2: {
      id: 'bot2' as OwnerId,
      name: 'Лесной альянс',
      color: '#10b981', // Зеленый
      darkColor: '#047857',
      lightColor: '#6ee7b7',
      glowColor: 'rgba(16, 185, 129, 0.4)',
      symbol: 'cross', // Форма: Крест / Лист
      symbolText: '☘️',
    },
    bot3: {
      id: 'bot3' as OwnerId,
      name: 'Золотая орда',
      color: '#f59e0b', // Желтый / Янтарный
      darkColor: '#b45309',
      lightColor: '#fde68a',
      glowColor: 'rgba(245, 158, 11, 0.4)',
      symbol: 'star', // Форма: Звезда / Корона
      symbolText: '👑',
    },
    neutral: {
      id: 'neutral' as OwnerId,
      name: 'Нейтральные',
      color: '#94a3b8', // Серый
      darkColor: '#475569',
      lightColor: '#cbd5e1',
      glowColor: 'rgba(148, 163, 184, 0.2)',
      symbol: 'circle', // Форма: Круг
      symbolText: '⚪',
    },
  },

  // --- Параметры сложности ботов ---
  BOT_DIFFICULTY: {
    easy: {
      decisionInterval: 3.4, // секунд между решениями
      aggressiveness: 0.35, // вероятность решиться на атаку
      sendRatio: 0.5,
      productionBonus: 0.0, // 0%
      makesMistakes: true,
      coordinateAttacks: false,
      considersDefenses: false,
    },
    medium: {
      decisionInterval: 2.4,
      aggressiveness: 0.5,
      sendRatio: 0.5,
      productionBonus: 0.0, // 0%
      makesMistakes: false,
      coordinateAttacks: false,
      considersDefenses: true,
    },
    hard: {
      decisionInterval: 1.75,
      aggressiveness: 0.65,
      sendRatio: 0.5,
      productionBonus: 0.05, // +5%
      makesMistakes: false,
      coordinateAttacks: true, // собирает силы с нескольких башен
      considersDefenses: true,
    },
    expert: {
      decisionInterval: 1.25,
      aggressiveness: 0.8,
      sendRatio: 0.5,
      productionBonus: 0.12, // +12%
      makesMistakes: false,
      coordinateAttacks: true, // координирует клещи / атаку с двух сторон
      considersDefenses: true,
    },
  } as Record<Difficulty, {
    decisionInterval: number;
    aggressiveness: number;
    sendRatio: number;
    productionBonus: number;
    makesMistakes: boolean;
    coordinateAttacks: boolean;
    considersDefenses: boolean;
  }>,

  // --- Ярусы башен и оборонительный обстрел (расширяемая система данных) ---
  TOWER_TIERS: [
    {
      tier: 1,
      minLevel: 1,
      maxLevel: 9,
      name: 'Хижина',
      shootInterval: 0,
      shootRadius: 0,
      damageKills: 0,
      description: 'Деревянная хижина-башня. Не обстреливает врагов.',
    },
    {
      tier: 2,
      minLevel: 10,
      maxLevel: 19,
      name: 'Каменная башня',
      projectileType: 'arrow',
      shootInterval: 1.0, // Каждые 1.0 сек
      shootRadius: 160,
      damageKills: 1, // Убивает 1 солдата за выстрел
      description: 'Каменная башня с лучниками. Стреляет стрелами (1 солдат/сек).',
    },
    {
      tier: 3,
      minLevel: 20,
      maxLevel: 29,
      name: 'Крепость',
      projectileType: 'spear',
      shootInterval: 1.2, // Каждые 1.2 сек
      shootRadius: 210,
      damageKills: 2, // Убивает 2 солдат за выстрел (баллиста)
      description: 'Крепость с баллистами. Пронзает до 2 врагов тяжелыми копьями.',
    },
    {
      tier: 4,
      minLevel: 30,
      maxLevel: 34,
      name: 'Цитадель',
      projectileType: 'boulder',
      shootInterval: 1.5, // Каждые 1.5 сек
      shootRadius: 260,
      damageKills: 5, // Удар по площади, до 5 солдат
      isAoE: true,
      aoeRadius: 40,
      description: 'Великая цитадель с катапультой. Мечет валуны с ударом по площади.',
    },
    // --- ЭПОХА II: СТАЛЬ, ПОРОХ И ЭЛЕКТРИЧЕСТВО (уровни 35 - 60) ---
    {
      tier: 5,
      minLevel: 35,
      maxLevel: 44,
      name: 'Пулемётный ДОТ',
      projectileType: 'bullet',
      shootInterval: 0.35, // Быстрая очередь
      shootRadius: 270,
      damageKills: 1,
      description: 'Укреплённый ДОТ. Поливает врагов быстрыми пулемётными очередями.',
    },
    {
      tier: 6,
      minLevel: 45,
      maxLevel: 52,
      name: 'Пушечный бастион',
      projectileType: 'cannonball',
      shootInterval: 1.7,
      shootRadius: 295,
      damageKills: 7,
      isAoE: true,
      aoeRadius: 56,
      dropsMines: true,
      mineInterval: 6.5,
      mineMaxCount: 3,
      description: 'Тяжёлая пушка с разрывными ядрами и установкой мин на подходах.',
    },
    {
      tier: 7,
      minLevel: 53,
      maxLevel: 60,
      name: 'Башня Тесла',
      projectileType: 'lightning',
      shootInterval: 1.15,
      shootRadius: 310,
      damageKills: 1,
      chainCount: 4, // Цепная молния по 4 солдатам
      dropsMines: true,
      mineInterval: 6.0,
      mineMaxCount: 4,
      description: 'Генератор цепных молний (бьёт до 4 целей) и минный заградитель.',
    },
    // --- ЗАДЕЛ ДЛЯ ЭПОХИ III (уровни 61 - 100): Ракеты и Лазеры ---
    {
      tier: 8,
      minLevel: 61,
      maxLevel: 79,
      name: 'Ракетная батарея',
      projectileType: 'missile',
      shootInterval: 1.5,
      shootRadius: 340,
      damageKills: 9,
      isAoE: true,
      aoeRadius: 65,
      dropsMines: true,
      mineInterval: 5.5,
      mineMaxCount: 4,
      description: 'Залповая ракетная установка с самонаведением (Эпоха III).',
    },
    {
      tier: 9,
      minLevel: 80,
      maxLevel: 100,
      name: 'Лазерный обелиск',
      projectileType: 'laser',
      shootInterval: 0.9,
      shootRadius: 370,
      damageKills: 6,
      chainCount: 6,
      dropsMines: true,
      mineInterval: 5.0,
      mineMaxCount: 5,
      description: 'Высокоэнергетический лазер, прожигающий колонны насквозь (Эпоха III).',
    },
  ] as TowerTierDef[],

  // --- Параметры противопехотных мин ---
  MINE_CONFIG: {
    TRIGGER_RADIUS: 22,
    BLAST_RADIUS: 48,
    DAMAGE_KILLS: 4,
    CHAIN_RADIUS: 90, // радиус перескока цепной молнии Теслы
  },

  // --- Скорости снарядов (пикселей в секунду) ---
  PROJECTILE_SPEEDS: {
    arrow: 340,
    spear: 290,
    boulder: 210,
    bullet: 620,
    cannonball: 250,
    lightning: 9999,
    missile: 310,
    laser: 9999,
  },

  // --- Визуальные радиусы башен на Canvas (в условных координатах) ---
  TOWER_VISUAL_RADIUS: {
    tier1: 38,
    tier2: 42,
    tier3: 46,
    tier4: 50,
    tier5: 53,
    tier6: 56,
    tier7: 59,
    tier8: 62,
    tier9: 65,
  } as Record<string, number>,

  // Пулы объектов для максимальной производительности 60 FPS
  MAX_SOLDIER_POOL: 600,
  MAX_PARTICLE_POOL: 350,
  MAX_PROJECTILE_POOL: 60,
};

/**
 * Получить определение яруса по уровню башни
 */
export function getTowerTier(level: number): TowerTierDef {
  const tiers = GAME_CONFIG.TOWER_TIERS;
  for (let i = tiers.length - 1; i >= 0; i--) {
    if (level >= tiers[i].minLevel) {
      return tiers[i];
    }
  }
  return tiers[0];
}

/**
 * Расчет производства солдат в секунду для башни
 */
export function calculateProduction(level: number, type: keyof typeof GAME_CONFIG.SPECIAL_TOWERS, owner: OwnerId, botDifficulty?: Difficulty): number {
  if (owner === 'neutral') return 0;

  const base = GAME_CONFIG.BASE_PRODUCTION + GAME_CONFIG.PRODUCTION_PER_LEVEL * level;
  const typeMod = GAME_CONFIG.SPECIAL_TOWERS[type].productionMultiplier;

  let bonus = 1.0;
  if (owner !== 'player' && botDifficulty) {
    bonus += GAME_CONFIG.BOT_DIFFICULTY[botDifficulty].productionBonus;
  }

  return base * typeMod * bonus;
}

/**
 * Расчет максимальной вместимости башни
 */
export function calculateCapacity(level: number, type: keyof typeof GAME_CONFIG.SPECIAL_TOWERS): number {
  const base = GAME_CONFIG.BASE_CAPACITY + GAME_CONFIG.CAPACITY_PER_LEVEL * level;
  const typeMod = GAME_CONFIG.SPECIAL_TOWERS[type].capacityMultiplier;
  return Math.round(base * typeMod);
}
