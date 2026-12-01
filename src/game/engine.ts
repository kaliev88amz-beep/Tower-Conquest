import { GAME_CONFIG, getTowerTier, calculateProduction, calculateCapacity } from './gameConfig';
import {
  Tower,
  Soldier,
  Projectile,
  Particle,
  OwnerId,
  CampaignLevelConfig,
  Difficulty,
  LevelResult,
} from './types';
import { soundManager } from './audio';

export interface GameEngineCallbacks {
  onLevelComplete: (result: LevelResult) => void;
  onTowerCaptured: (tower: Tower, prevOwner: OwnerId) => void;
  onTowerLevelUp: (tower: Tower) => void;
}

export class GameEngine {
  public towers: Tower[] = [];
  public soldiers: Soldier[] = [];
  public projectiles: Projectile[] = [];
  public particles: Particle[] = [];

  public levelConfig: CampaignLevelConfig;
  public difficulty: Difficulty;
  public gameSpeed: number = 1;
  public isPaused: boolean = false;
  public isGameOver: boolean = false;
  public timeElapsed: number = 0;

  // Multi-tower selection
  public selectedTowerIds: Set<string> = new Set();
  public dragCurrentPos: { x: number; y: number } | null = null;
  public sendRatio: number = GAME_CONFIG.DEFAULT_SEND_RATIO;

  // Statistics
  public soldiersSent: number = 0;
  public soldiersLost: number = 0;
  public towersCaptured: number = 0;
  public playerInitialTowerIds: Set<string> = new Set();
  public playerEverLostTower: boolean = false;

  // Bot timers
  private botDecisionTimers: Record<string, number> = {
    bot1: 0,
    bot2: 0,
    bot3: 0,
  };

  // Queued soldier dispatch events for staggered columns
  private pendingDispatches: {
    fromId: string;
    toId: string;
    owner: OwnerId;
    remainingSoldiers: number;
    timer: number;
    originLevel: number;
  }[] = [];

  private callbacks: GameEngineCallbacks;

  // Pools
  private nextSoldierId = 1;
  private nextProjectileId = 1;

  constructor(levelConfig: CampaignLevelConfig, callbacks: GameEngineCallbacks, gameSpeed: number = 1) {
    this.levelConfig = levelConfig;
    this.difficulty = levelConfig.difficulty;
    this.gameSpeed = gameSpeed;
    this.callbacks = callbacks;
    this.initLevel();
  }

  private initLevel(): void {
    this.timeElapsed = 0;
    this.isPaused = false;
    this.isGameOver = false;
    this.soldiersSent = 0;
    this.soldiersLost = 0;
    this.towersCaptured = 0;
    this.playerEverLostTower = false;
    this.selectedTowerIds.clear();
    this.dragCurrentPos = null;

    // Инициализация башен
    this.towers = this.levelConfig.towers.map((t, index) => {
      const id = `t_${index}`;
      if (t.owner === 'player') {
        this.playerInitialTowerIds.add(id);
      }
      return {
        id,
        x: t.x,
        y: t.y,
        owner: t.owner,
        garrison: t.garrison,
        level: t.level,
        type: t.type || 'standard',
        shootCooldown: Math.random() * 0.5, // легкий разброс для естественности
        levelUpFlash: 0,
      };
    });

    // Очистка очередей и списков
    this.soldiers = [];
    this.projectiles = [];
    this.particles = [];
    this.pendingDispatches = [];

    // Инициализация таймеров ботов
    const botDiff = GAME_CONFIG.BOT_DIFFICULTY[this.difficulty];
    this.botDecisionTimers = {
      bot1: Math.random() * botDiff.decisionInterval,
      bot2: Math.random() * botDiff.decisionInterval,
      bot3: Math.random() * botDiff.decisionInterval,
    };
  }

  /**
   * Основной цикл обновления игры (фиксированный шаг симуляции)
   */
  public update(dt: number): void {
    if (this.isPaused || this.isGameOver) return;

    const scaledDt = dt * this.gameSpeed;
    this.timeElapsed += scaledDt;

    // 1. Производство в башнях и повышение уровней
    this.updateTowerProduction(scaledDt);

    // 2. Обработка очереди выхода солдат из башен
    this.updatePendingDispatches(scaledDt);

    // 3. Перемещение солдат
    this.updateSoldiers(scaledDt);

    // 4. Оборонительный обстрел башен (Стрелы, Копья, Камни)
    this.updateTowerDefenses(scaledDt);

    // 5. Полет снарядов и попадания
    this.updateProjectiles(scaledDt);

    // 6. Частицы и визуальные анимации
    this.updateParticles(scaledDt);

    // 7. Искусственный интеллект ботов
    this.updateBots(scaledDt);

    // 8. Проверка победы или поражения
    this.checkGameConditions();
  }

  /**
   * Производство солдат и автоматический рост уровня при достижении вместимости
   */
  private updateTowerProduction(dt: number): void {
    for (const tower of this.towers) {
      if (tower.levelUpFlash && tower.levelUpFlash > 0) {
        tower.levelUpFlash = Math.max(0, tower.levelUpFlash - dt * 2.5);
      }

      if (tower.captureWave) {
        tower.captureWave.radius += dt * 140;
        tower.captureWave.alpha = Math.max(0, 1 - tower.captureWave.radius / tower.captureWave.maxRadius);
        if (tower.captureWave.radius >= tower.captureWave.maxRadius) {
          tower.captureWave = undefined;
        }
      }

      if (tower.owner === 'neutral') continue;

      const prod = calculateProduction(tower.level, tower.type, tower.owner, this.difficulty);
      const cap = calculateCapacity(tower.level, tower.type);

      tower.garrison += prod * dt;

      // Правило: при достижении вместимости башня автоматически повышает уровень на 1
      if (tower.garrison >= cap) {
        if (tower.level < GAME_CONFIG.MAX_TOWER_LEVEL) {
          tower.level += 1;
          tower.levelUpFlash = 1.0;
          this.spawnLevelUpParticles(tower.x, tower.y);
          if (tower.owner === 'player') {
            soundManager.playLevelUp();
          }
          this.callbacks.onTowerLevelUp(tower);
        } else {
          // Максимальный уровень: лишние солдаты медленно убывают
          if (tower.garrison > cap) {
            tower.garrison = Math.max(cap, tower.garrison - GAME_CONFIG.EXCESS_DECAY_RATE * dt);
          }
        }
      }
    }
  }

  /**
   * Запуск выхода солдат из очереди
   */
  private updatePendingDispatches(dt: number): void {
    for (let i = this.pendingDispatches.length - 1; i >= 0; i--) {
      const dispatch = this.pendingDispatches[i];
      dispatch.timer -= dt;

      while (dispatch.timer <= 0 && dispatch.remainingSoldiers > 0) {
        this.spawnSingleSoldier(dispatch.fromId, dispatch.toId, dispatch.owner, dispatch.originLevel);
        dispatch.remainingSoldiers--;
        dispatch.timer += GAME_CONFIG.SOLDIER_SPAWN_INTERVAL;
      }

      if (dispatch.remainingSoldiers <= 0) {
        this.pendingDispatches.splice(i, 1);
      }
    }
  }

  private spawnSingleSoldier(fromId: string, toId: string, owner: OwnerId, originLevel: number): void {
    const fromTower = this.towers.find(t => t.id === fromId);
    const toTower = this.towers.find(t => t.id === toId);
    if (!fromTower || !toTower) return;

    const dx = toTower.x - fromTower.x;
    const dy = toTower.y - fromTower.y;
    const dist = Math.hypot(dx, dy);

    this.soldiers.push({
      id: this.nextSoldierId++,
      owner,
      fromId,
      toId,
      startX: fromTower.x,
      startY: fromTower.y,
      targetX: toTower.x,
      targetY: toTower.y,
      x: fromTower.x,
      y: fromTower.y,
      progress: 0,
      speed: GAME_CONFIG.SOLDIER_SPEED,
      totalDistance: Math.max(1, dist),
      originLevel,
      active: true,
    });
  }

  /**
   * Перемещение солдат и столкновения у башни
   */
  private updateSoldiers(dt: number): void {
    for (let i = this.soldiers.length - 1; i >= 0; i--) {
      const s = this.soldiers[i];
      if (!s.active) {
        this.soldiers.splice(i, 1);
        continue;
      }

      const step = (s.speed * dt) / s.totalDistance;
      s.progress += step;

      s.x = s.startX + (s.targetX - s.startX) * s.progress;
      s.y = s.startY + (s.targetY - s.startY) * s.progress;

      // Прибытие к башне назначения
      if (s.progress >= 1.0) {
        s.active = false;
        this.soldiers.splice(i, 1);
        this.handleSoldierArrival(s);
      }
    }
  }

  /**
   * Обработка прибытия солдата к башне (подкрепление или осада)
   */
  private handleSoldierArrival(soldier: Soldier): void {
    const tower = this.towers.find(t => t.id === soldier.toId);
    if (!tower) return;

    if (tower.owner === soldier.owner) {
      // ПОДКРЕПЛЕНИЕ СВОЕЙ БАШНИ
      tower.garrison += 1;
      const cap = calculateCapacity(tower.level, tower.type);
      if (tower.garrison >= cap && tower.level < GAME_CONFIG.MAX_TOWER_LEVEL) {
        tower.level += 1;
        tower.levelUpFlash = 1.0;
        this.spawnLevelUpParticles(tower.x, tower.y);
        if (tower.owner === 'player') {
          soundManager.playLevelUp();
        }
        this.callbacks.onTowerLevelUp(tower);
      }
    } else {
      // ОСАДА / БОЙ У ЧУЖОЙ ИЛИ НЕЙТРАЛЬНОЙ БАШНИ
      tower.garrison -= 1;
      this.spawnCombatParticles(tower.x, tower.y, soldier.owner);

      if (soldier.owner === 'player' || tower.owner === 'player') {
        soundManager.playHit();
      }

      // Башня пала!
      if (tower.garrison < 0) {
        const prevOwner = tower.owner;
        tower.owner = soldier.owner;
        tower.garrison = Math.abs(tower.garrison);

        // Правило: Захваченная башня стартует с уровнем не выше 1 + (уровень до захвата) / 3
        const prevLevel = tower.level;
        tower.level = Math.max(1, 1 + Math.floor(prevLevel / GAME_CONFIG.CAPTURED_LEVEL_DIVISOR));

        // Волна захвата цвета нового владельца
        tower.captureWave = {
          owner: soldier.owner,
          radius: 10,
          maxRadius: 110,
          alpha: 1.0,
        };

        if (soldier.owner === 'player') {
          soundManager.playCapture();
          this.towersCaptured++;
        }

        if (prevOwner === 'player') {
          this.playerEverLostTower = true;
          this.soldiersLost += 1;
        }

        this.callbacks.onTowerCaptured(tower, prevOwner);
      }
    }
  }

  /**
   * Оборонительный обстрел ярусов башен (Стрелы, Копья, Валуны)
   */
  private updateTowerDefenses(dt: number): void {
    for (const tower of this.towers) {
      if (tower.owner === 'neutral') continue;

      const tier = getTowerTier(tower.level);
      if (tier.shootInterval <= 0 || !tier.projectileType) continue;

      tower.shootCooldown -= dt;
      if (tower.shootCooldown > 0) continue;

      // Ищем вражеских солдат, приближающихся к башне
      const targets = this.soldiers.filter(s => {
        if (!s.active || s.owner === tower.owner) return false;
        const dx = s.x - tower.x;
        const dy = s.y - tower.y;
        return Math.hypot(dx, dy) <= tier.shootRadius;
      });

      if (targets.length === 0) continue;

      // Сортируем: сначала те, кто ближе всего к башне
      targets.sort((a, b) => {
        const da = Math.hypot(a.x - tower.x, a.y - tower.y);
        const db = Math.hypot(b.x - tower.x, b.y - tower.y);
        return da - db;
      });

      const primaryTarget = targets[0];
      const projSpeed = GAME_CONFIG.PROJECTILE_SPEEDS[tier.projectileType];

      this.projectiles.push({
        id: this.nextProjectileId++,
        type: tier.projectileType,
        startX: tower.x,
        startY: tower.y - 15,
        targetX: primaryTarget.x,
        targetY: primaryTarget.y,
        currentX: tower.x,
        currentY: tower.y - 15,
        progress: 0,
        speed: projSpeed,
        targetSoldierId: primaryTarget.id,
        killsRemaining: tier.damageKills,
        isAoE: tier.isAoE,
        aoeRadius: tier.aoeRadius,
        active: true,
        owner: tower.owner,
      });

      soundManager.playShoot(tier.projectileType);
      tower.shootCooldown = tier.shootInterval;
    }
  }

  /**
   * Обновление снарядов
   */
  private updateProjectiles(dt: number): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      if (!p.active) {
        this.projectiles.splice(i, 1);
        continue;
      }

      const dx = p.targetX - p.startX;
      const dy = p.targetY - p.startY;
      const totalDist = Math.max(1, Math.hypot(dx, dy));

      p.progress += (p.speed * dt) / totalDist;
      p.currentX = p.startX + dx * Math.min(1, p.progress);
      p.currentY = p.startY + dy * Math.min(1, p.progress);

      if (p.progress >= 1.0) {
        p.active = false;
        this.handleProjectileHit(p);
        this.projectiles.splice(i, 1);
      }
    }
  }

  private handleProjectileHit(p: Projectile): void {
    let killed = 0;

    if (p.isAoE && p.aoeRadius) {
      // Удар по области (катапульта цитадели)
      this.spawnExplosionParticles(p.targetX, p.targetY);

      for (let i = this.soldiers.length - 1; i >= 0 && killed < p.killsRemaining; i--) {
        const s = this.soldiers[i];
        if (!s.active || s.owner === p.owner) continue;

        const dist = Math.hypot(s.x - p.targetX, s.y - p.targetY);
        if (dist <= p.aoeRadius) {
          s.active = false;
          this.spawnSoldierDeathParticles(s.x, s.y, s.owner);
          if (s.owner === 'player') this.soldiersLost++;
          killed++;
        }
      }
    } else {
      // Прицельный выстрел (стрела, копьё)
      this.spawnSparkParticles(p.targetX, p.targetY);

      // Сначала устраняем назначенного солдата
      const directTarget = this.soldiers.find(s => s.id === p.targetSoldierId && s.active);
      if (directTarget) {
        directTarget.active = false;
        this.spawnSoldierDeathParticles(directTarget.x, directTarget.y, directTarget.owner);
        if (directTarget.owner === 'player') this.soldiersLost++;
        killed++;
      }

      // Если пробивает нескольких (копье баллисты killsRemaining = 2)
      if (killed < p.killsRemaining) {
        const nearby = this.soldiers.filter(
          s => s.active && s.owner !== p.owner && Math.hypot(s.x - p.targetX, s.y - p.targetY) < 35
        );
        for (const extra of nearby) {
          if (killed >= p.killsRemaining) break;
          extra.active = false;
          this.spawnSoldierDeathParticles(extra.x, extra.y, extra.owner);
          if (extra.owner === 'player') this.soldiersLost++;
          killed++;
        }
      }
    }
  }

  /**
   * Искусственный интеллект ботов
   */
  private updateBots(dt: number): void {
    const botFactions: OwnerId[] = ['bot1', 'bot2', 'bot3'];
    const botCfg = GAME_CONFIG.BOT_DIFFICULTY[this.difficulty];

    for (const bot of botFactions) {
      const myTowers = this.towers.filter(t => t.owner === bot);
      if (myTowers.length === 0) continue;

      this.botDecisionTimers[bot] -= dt;
      if (this.botDecisionTimers[bot] > 0) continue;

      // Сброс таймера решения бота
      this.botDecisionTimers[bot] = botCfg.decisionInterval * (0.8 + Math.random() * 0.4);

      // Бот оценивает обстановку
      this.executeBotDecision(bot, myTowers, botCfg);
    }
  }

  private executeBotDecision(
    bot: OwnerId,
    myTowers: Tower[],
    cfg: (typeof GAME_CONFIG.BOT_DIFFICULTY)['easy']
  ): void {
    if (Math.random() > cfg.aggressiveness) return;

    // 1. Проверяем, угрожает ли какой-то башне бота атака (подкрепление)
    const threatenedTower = myTowers.find(t => {
      const incomingEnemies = this.soldiers.filter(s => s.active && s.toId === t.id && s.owner !== bot);
      return incomingEnemies.length > t.garrison * 0.7;
    });

    if (threatenedTower) {
      // Ищем другую башню с достаточным запасом для подкрепления
      const helper = myTowers
        .filter(t => t.id !== threatenedTower.id && t.garrison >= 10)
        .sort((a, b) => b.garrison - a.garrison)[0];

      if (helper) {
        this.sendTroops([helper.id], threatenedTower.id, cfg.sendRatio, bot);
        return;
      }
    }

    // 2. Поиск наилучшей цели для атаки или экспансии
    const targetCandidates = this.towers.filter(t => t.owner !== bot);
    if (targetCandidates.length === 0) return;

    // Оценка каждой цели
    let bestTarget: Tower | null = null;
    let highestScore = -999999;

    for (const candidate of targetCandidates) {
      // Находим ближайшую к цели башню бота
      let minDist = 99999;
      let closestMyTower: Tower = myTowers[0];

      for (const myT of myTowers) {
        const d = Math.hypot(myT.x - candidate.x, myT.y - candidate.y);
        if (d < minDist) {
          minDist = d;
          closestMyTower = myT;
        }
      }

      // Оценка по формуле привлекательности цели
      let score = 0;

      // Нейтральные башни в начале очень привлекательны
      if (candidate.owner === 'neutral') {
        score += 80 - candidate.garrison * 1.5;
      } else {
        // Башни соперников: чем слабее гарнизон, тем желаннее
        score += 60 - candidate.garrison * 1.2;
      }

      // Расстояние (ближе = лучше)
      score -= minDist * 0.08;

      // Учет оборонительного яруса цели (если бот не Лёгкий)
      if (cfg.considersDefenses) {
        const tier = getTowerTier(candidate.level);
        if (tier.tier === 2) score -= 15; // стрелы
        if (tier.tier === 3) score -= 30; // копья
        if (tier.tier >= 4) score -= 50; // камни/цитадель
      }

      // Лёгкий бот иногда делает нелепые ошибки в оценке
      if (cfg.makesMistakes && Math.random() < 0.4) {
        score += (Math.random() - 0.5) * 50;
      }

      if (score > highestScore) {
        highestScore = score;
        bestTarget = candidate;
      }
    }

    if (!bestTarget) return;

    // Сложный и Эксперт могут собирать армию из нескольких башен для одной атаки
    if (cfg.coordinateAttacks && myTowers.length >= 2) {
      const readyTowers = myTowers.filter(t => t.garrison >= 12);
      const totalAvailable = readyTowers.reduce((sum, t) => sum + Math.floor(t.garrison * cfg.sendRatio), 0);

      // Требуемый перевес для штурма
      const targetDefenseTier = getTowerTier(bestTarget.level).tier;
      const requiredSurplus = targetDefenseTier >= 3 ? 1.6 : 1.2;

      if (totalAvailable >= bestTarget.garrison * requiredSurplus) {
        const sendFrom = readyTowers.slice(0, 3).map(t => t.id);
        this.sendTroops(sendFrom, bestTarget.id, cfg.sendRatio, bot);
        return;
      }
    }

    // Одиночная атака из самой боеготовой башни
    const strongestTower = [...myTowers].sort((a, b) => b.garrison - a.garrison)[0];
    if (strongestTower && strongestTower.garrison >= 8) {
      const troopsToSend = Math.floor(strongestTower.garrison * cfg.sendRatio);
      // Если бот не Лёгкий, он избегает самоубийственных атак
      if (!cfg.makesMistakes && troopsToSend < bestTarget.garrison * 0.7 && bestTarget.owner !== 'neutral') {
        // Вместо бессмысленной атаки перекачиваем силы в передовую башню
        const forwardTower = [...myTowers].sort((a, b) => {
          return Math.hypot(a.x - bestTarget.x, a.y - bestTarget.y) - Math.hypot(b.x - bestTarget.x, b.y - bestTarget.y);
        })[0];

        if (forwardTower && forwardTower.id !== strongestTower.id) {
          this.sendTroops([strongestTower.id], forwardTower.id, cfg.sendRatio, bot);
          return;
        }
      }

      this.sendTroops([strongestTower.id], bestTarget.id, cfg.sendRatio, bot);
    }
  }

  /**
   * Отправка солдат из нескольких башен к цели
   */
  public sendTroops(
    fromTowerIds: string[],
    targetTowerId: string,
    ratio: number,
    initiatorOwner: OwnerId
  ): boolean {
    const targetTower = this.towers.find(t => t.id === targetTowerId);
    if (!targetTower) return false;

    let anySent = false;

    for (const fromId of fromTowerIds) {
      if (fromId === targetTowerId) continue;

      const fromTower = this.towers.find(t => t.id === fromId);
      if (!fromTower || fromTower.owner !== initiatorOwner) continue;

      const sendCount = Math.floor(fromTower.garrison * ratio);
      if (sendCount < 1) continue;

      fromTower.garrison -= sendCount;
      anySent = true;

      if (initiatorOwner === 'player') {
        this.soldiersSent += sendCount;
      }

      // Добавляем в очередь порционного выхода солдат
      this.pendingDispatches.push({
        fromId: fromTower.id,
        toId: targetTower.id,
        owner: initiatorOwner,
        remainingSoldiers: sendCount,
        timer: 0,
        originLevel: fromTower.level,
      });
    }

    if (anySent && initiatorOwner === 'player') {
      soundManager.playSend();
    }

    return anySent;
  }

  /**
   * Проверка условий завершения игры (Победа или Поражение)
   */
  private checkGameConditions(): void {
    if (this.isGameOver) return;

    const botTowers = this.towers.filter(t => t.owner.startsWith('bot'));
    const botSoldiers = this.soldiers.filter(s => s.active && s.owner.startsWith('bot'));
    const botDispatches = this.pendingDispatches.filter(d => d.owner.startsWith('bot'));

    const playerTowers = this.towers.filter(t => t.owner === 'player');
    const playerSoldiers = this.soldiers.filter(s => s.active && s.owner === 'player');
    const playerDispatches = this.pendingDispatches.filter(d => d.owner === 'player');

    // Победа: у всех соперников не осталось башен и солдат в пути
    if (botTowers.length === 0 && botSoldiers.length === 0 && botDispatches.length === 0) {
      this.isGameOver = true;
      let stars = 1;
      if (this.timeElapsed <= this.levelConfig.timeLimit2Stars) stars++;
      if (!this.playerEverLostTower) stars++;

      soundManager.playVictory();

      this.callbacks.onLevelComplete({
        won: true,
        stars,
        timeElapsed: Math.round(this.timeElapsed),
        soldiersSent: this.soldiersSent,
        soldiersLost: this.soldiersLost,
        towersCaptured: this.towersCaptured,
        lostAnyTower: this.playerEverLostTower,
      });
      return;
    }

    // Поражение: у игрока не осталось башен и солдат в пути
    if (playerTowers.length === 0 && playerSoldiers.length === 0 && playerDispatches.length === 0) {
      this.isGameOver = true;
      soundManager.playDefeat();

      this.callbacks.onLevelComplete({
        won: false,
        stars: 0,
        timeElapsed: Math.round(this.timeElapsed),
        soldiersSent: this.soldiersSent,
        soldiersLost: this.soldiersLost,
        towersCaptured: this.towersCaptured,
        lostAnyTower: true,
      });
    }
  }

  // --- Частицы и визуальные эффекты ---

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      if (!p.active) {
        this.particles.splice(i, 1);
        continue;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= p.decay * dt;

      if (p.life <= 0) {
        p.active = false;
        this.particles.splice(i, 1);
      }
    }
  }

  private spawnCombatParticles(x: number, y: number, attackerOwner: OwnerId): void {
    const color = GAME_CONFIG.OWNERS[attackerOwner].color;
    for (let i = 0; i < 4; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 40 + Math.random() * 60;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1.0,
        decay: 3.5,
        color,
        size: 3 + Math.random() * 2,
        shape: 'spark',
        active: true,
      });
    }
  }

  private spawnSoldierDeathParticles(x: number, y: number, owner: OwnerId): void {
    const color = GAME_CONFIG.OWNERS[owner].color;
    for (let i = 0; i < 6; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 30 + Math.random() * 50;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1.0,
        decay: 3.0,
        color,
        size: 3 + Math.random() * 2,
        shape: 'circle',
        active: true,
      });
    }
  }

  private spawnSparkParticles(x: number, y: number): void {
    for (let i = 0; i < 5; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 60 + Math.random() * 80;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1.0,
        decay: 4.0,
        color: '#fef08a',
        size: 2.5,
        shape: 'spark',
        active: true,
      });
    }
  }

  private spawnExplosionParticles(x: number, y: number): void {
    for (let i = 0; i < 16; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 50 + Math.random() * 120;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1.0,
        decay: 2.2,
        color: i % 2 === 0 ? '#ea580c' : '#78716c',
        size: 4 + Math.random() * 5,
        shape: 'debris',
        active: true,
      });
    }
  }

  private spawnLevelUpParticles(x: number, y: number): void {
    for (let i = 0; i < 14; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 40 + Math.random() * 80;
      this.particles.push({
        x,
        y: y - 20,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 30,
        life: 1.0,
        decay: 1.8,
        color: '#facc15',
        size: 4 + Math.random() * 3,
        shape: 'star',
        active: true,
      });
    }
  }
}
