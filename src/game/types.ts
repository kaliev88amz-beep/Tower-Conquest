export type OwnerId = 'player' | 'bot1' | 'bot2' | 'bot3' | 'neutral';

export type TowerType = 'standard' | 'forge' | 'wall' | 'treasure';

export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert';

export type BiomeType = 'meadow' | 'desert' | 'snow' | 'lava' | 'industrial' | 'cyber' | 'orbital' | 'void';

export type ProjectileType = 'arrow' | 'spear' | 'boulder' | 'bullet' | 'cannonball' | 'lightning' | 'missile' | 'laser';

export interface TowerTierDef {
  tier: number;
  minLevel: number;
  maxLevel: number;
  name: string;
  projectileType?: ProjectileType;
  shootInterval: number; // in seconds
  shootRadius: number; // in canvas pixels
  damageKills: number; // how many soldiers/hp damaged per shot
  isAoE?: boolean;
  aoeRadius?: number;
  chainCount?: number; // for Tesla lightning chains
  dropsMines?: boolean; // whether tower deploys proximity mines
  mineInterval?: number; // seconds between mine drops
  mineMaxCount?: number; // max active mines per tower
  description: string;
}

export interface Tower {
  id: string;
  x: number; // relative 0..1000
  y: number;
  owner: OwnerId;
  garrison: number; // floating-point inside engine, rounded for display
  level: number;
  type: TowerType;
  shootCooldown: number; // seconds remaining until next shot
  mineCooldown?: number; // seconds remaining until next mine drop
  lastCaptureTime?: number;
  lastLevelUpTime?: number;
  levelUpFlash?: number; // 0..1 animation timer
  captureWave?: {
    owner: OwnerId;
    radius: number;
    maxRadius: number;
    alpha: number;
  };
}

export interface Soldier {
  id: number;
  owner: OwnerId;
  fromId: string;
  toId: string;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  x: number;
  y: number;
  progress: number; // 0..1
  speed: number;
  totalDistance: number;
  originLevel: number; // to render matching gear/tier
  hp: number; // 1 = standard, 2 = armored (survives 1 defense hit)
  maxHp: number;
  active: boolean;
}

export interface Projectile {
  id: number;
  type: ProjectileType;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  currentX: number;
  currentY: number;
  progress: number; // 0..1
  speed: number;
  targetSoldierId?: number;
  killsRemaining: number;
  isAoE?: boolean;
  aoeRadius?: number;
  active: boolean;
  owner: OwnerId;
}

export interface Mine {
  id: number;
  towerId: string;
  owner: OwnerId;
  x: number;
  y: number;
  triggerRadius: number;
  blastRadius: number;
  damageKills: number;
  pulsePhase: number;
  active: boolean;
}

export interface LightningBolt {
  points: { x: number; y: number }[];
  color: string;
  life: number; // 0..1
  isLaser?: boolean;
  active: boolean;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number; // 0..1
  decay: number;
  color: string;
  size: number;
  shape: 'circle' | 'spark' | 'smoke' | 'star' | 'debris' | 'ring';
  active: boolean;
}

export interface CampaignLevelConfig {
  id: number;
  name: string;
  biome: BiomeType;
  difficulty: Difficulty;
  timeLimit2Stars: number; // in seconds
  description: string;
  isBoss?: boolean;
  maxTowerLevel?: number; // defaults to 30 in Epoch 1, 45 or 60 in Epoch 2, 80 or 100 in Epoch 3
  epoch?: 1 | 2 | 3;
  towers: {
    x: number; // 0..1000 coordinate space
    y: number;
    owner: OwnerId;
    garrison: number;
    level: number;
    type?: TowerType;
  }[];
}

export interface LevelResult {
  won: boolean;
  stars: number; // 0..3
  timeElapsed: number;
  soldiersSent: number;
  soldiersLost: number;
  towersCaptured: number;
  lostAnyTower: boolean;
}

export interface GameSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  vibrationEnabled: boolean;
  gameSpeed: number; // 1 or 2
  showDefenseRadius: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  progress: number;
  maxProgress: number;
}
