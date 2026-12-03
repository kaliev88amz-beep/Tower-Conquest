import { GAME_CONFIG, getTowerTier } from './gameConfig';
import { GameEngine } from './engine';
import { Tower, BiomeType, OwnerId } from './types';

export class GameRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private engine: GameEngine;
  private scale: number = 1;
  private offsetX: number = 0;
  private offsetY: number = 0;
  public showDefenseRadius: boolean = true;

  private viewOriginX: number = 0;
  private viewOriginY: number = 0;
  private viewSpan: number = 1000;
  private mobileBoost: number = 1;

  constructor(canvas: HTMLCanvasElement, engine: GameEngine) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.engine = engine;
  }

  public setEngine(engine: GameEngine): void {
    this.engine = engine;
  }

  private getTowerDrawRadius(tower: Tower): number {
    const tier = getTowerTier(tower.level);
    const radiusKey = `tier${Math.min(9, tier.tier)}`;
    const baseRadius = GAME_CONFIG.TOWER_VISUAL_RADIUS[radiusKey] || 42;
    return Math.min(68, baseRadius * this.mobileBoost);
  }

  /**
   * Конвертация экранных координат тача/мыши в виртуальное пространство карты
   */
  public screenToVirtual(screenX: number, screenY: number): { x: number; y: number } {
    return {
      x: this.viewOriginX + (screenX - this.offsetX) / this.scale,
      y: this.viewOriginY + (screenY - this.offsetY) / this.scale,
    };
  }

  /**
   * Найти башню под указателем (с щедрым радиусом для мобильных пальцев)
   */
  public findTowerAt(virtualX: number, virtualY: number, touchMargin: number = 26): Tower | null {
    for (const t of this.engine.towers) {
      const drawRadius = this.getTowerDrawRadius(t);
      const dist = Math.hypot(t.x - virtualX, t.y - virtualY);
      if (dist <= drawRadius + touchMargin) {
        return t;
      }
    }
    return null;
  }

  /**
   * Главный метод отрисовки кадра
   */
  public render(): void {
    const ctx = this.ctx;
    const canvas = this.canvas;
    const dpr = window.devicePixelRatio || 1;

    // Проверяем соответствие размеров canvas реальным пикселям экрана
    const displayWidth = canvas.clientWidth;
    const displayHeight = canvas.clientHeight;

    if (canvas.width !== displayWidth * dpr || canvas.height !== displayHeight * dpr) {
      canvas.width = displayWidth * dpr;
      canvas.height = displayHeight * dpr;
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    // Автоматически кадрируем поле вокруг башен, чтобы на телефоне замки были крупными
    const towers = this.engine.towers;
    if (towers.length > 0) {
      let minX = 1000;
      let maxX = 0;
      let minY = 1000;
      let maxY = 0;
      for (const t of towers) {
        if (t.x < minX) minX = t.x;
        if (t.x > maxX) maxX = t.x;
        if (t.y < minY) minY = t.y;
        if (t.y > maxY) maxY = t.y;
      }
      const pad = 120;
      const rawSpanX = maxX - minX + pad * 2;
      const rawSpanY = maxY - minY + pad * 2;
      this.viewSpan = Math.min(1000, Math.max(700, rawSpanX, rawSpanY));
      const centerX = (minX + maxX) / 2;
      const centerY = (minY + maxY) / 2;
      this.viewOriginX = Math.max(0, Math.min(1000 - this.viewSpan, centerX - this.viewSpan / 2));
      this.viewOriginY = Math.max(0, Math.min(1000 - this.viewSpan, centerY - this.viewSpan / 2));
    } else {
      this.viewOriginX = 0;
      this.viewOriginY = 0;
      this.viewSpan = 1000;
    }

    // Учитываем безопасные отступы сверху и снизу под HUD (Dynamic Island / нижняя панель)
    const sidePad = 14;
    const topHudPad = displayHeight > 560 ? 112 : 76;
    const bottomHudPad = displayHeight > 560 ? 84 : 64;
    const availWidth = Math.max(200, displayWidth - sidePad * 2);
    const availHeight = Math.max(200, displayHeight - topHudPad - bottomHudPad);

    this.scale = Math.min(availWidth / this.viewSpan, availHeight / this.viewSpan);
    this.offsetX = (displayWidth - this.viewSpan * this.scale) / 2;
    this.offsetY = topHudPad + (availHeight - this.viewSpan * this.scale) / 2;

    // На узких экранах слегка увеличиваем визуальный размер башен и шрифтов для комфорта пальца
    this.mobileBoost = this.scale < 0.65 ? Math.min(1.36, 0.6 / Math.max(0.32, this.scale)) : 1.0;

    // 1. Отрисовка фона биома на весь экран
    this.renderBiomeBackground(displayWidth, displayHeight);

    // Смещаем контекст в виртуальные координаты кадра
    ctx.save();
    ctx.translate(this.offsetX, this.offsetY);
    ctx.scale(this.scale, this.scale);
    ctx.translate(-this.viewOriginX, -this.viewOriginY);

    // 2. Дороги и тропы между башнями
    this.renderRoads();

    // 3. Радиусы обстрела (если активны)
    this.renderDefenseRadii();

    // 4. Противопехотные мины на дорогах
    this.renderMines();

    // 5. Линии протягивания войск пальцем
    this.renderDragLines();

    // 6. Башни
    this.renderTowers();

    // 7. Колонны марширующих солдат
    this.renderSoldiers();

    // 8. Снаряды и разряды молний
    this.renderProjectiles();
    this.renderLightningBolts();

    // 9. Частицы и эффекты
    this.renderParticles();

    ctx.restore();
    ctx.restore();
  }

  // --- Отрисовка окружения и дорог ---

  private renderBiomeBackground(width: number, height: number): void {
    const ctx = this.ctx;
    const biome = this.engine.levelConfig.biome;

    const grad = ctx.createLinearGradient(0, 0, width, height);

    if (biome === 'meadow') {
      grad.addColorStop(0, '#14532d'); // Темно-зеленый
      grad.addColorStop(0.5, '#15803d');
      grad.addColorStop(1, '#166534');
    } else if (biome === 'desert') {
      grad.addColorStop(0, '#78350f'); // Пустынный янтарь
      grad.addColorStop(0.5, '#92400e');
      grad.addColorStop(1, '#b45309');
    } else if (biome === 'snow') {
      grad.addColorStop(0, '#0f172a'); // Ледяной индиго
      grad.addColorStop(0.5, '#1e293b');
      grad.addColorStop(1, '#334155');
    } else if (biome === 'industrial') {
      grad.addColorStop(0, '#1e293b'); // Сталь и порох
      grad.addColorStop(0.5, '#27272a');
      grad.addColorStop(1, '#18181b');
    } else if (biome === 'cyber') {
      grad.addColorStop(0, '#090d16'); // Неоновая цитадель
      grad.addColorStop(0.5, '#1e1b4b');
      grad.addColorStop(1, '#0f172a');
    } else if (biome === 'orbital') {
      grad.addColorStop(0, '#09111e'); // Орбитальная платформа
      grad.addColorStop(0.5, '#162033');
      grad.addColorStop(1, '#0f172a');
    } else if (biome === 'void') {
      grad.addColorStop(0, '#090414'); // Квантовая бездна
      grad.addColorStop(0.5, '#1c1033');
      grad.addColorStop(1, '#090b16');
    } else {
      // lava
      grad.addColorStop(0, '#450a0a'); // Багрово-вулканический
      grad.addColorStop(0.5, '#7f1d1d');
      grad.addColorStop(1, '#1c1917');
    }

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Сетка/текстура плитки
    ctx.strokeStyle =
      biome === 'cyber' || biome === 'orbital'
        ? 'rgba(56, 189, 248, 0.08)'
        : biome === 'void'
        ? 'rgba(244, 63, 94, 0.07)'
        : biome === 'industrial'
        ? 'rgba(245, 158, 11, 0.06)'
        : 'rgba(255, 255, 255, 0.04)';
    ctx.lineWidth = 1;
    const gridSize = 40;
    for (let x = 0; x < width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  }

  private renderRoads(): void {
    const ctx = this.ctx;
    const towers = this.engine.towers;

    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (let i = 0; i < towers.length; i++) {
      for (let j = i + 1; j < towers.length; j++) {
        const t1 = towers[i];
        const t2 = towers[j];
        const dist = Math.hypot(t1.x - t2.x, t1.y - t2.y);
        // Рисуем дорогу только между относительно близкими башнями (до 480px)
        if (dist < 480) {
          ctx.beginPath();
          ctx.moveTo(t1.x, t1.y);
          ctx.lineTo(t2.x, t2.y);
          ctx.stroke();
        }
      }
    }

    // Внутренняя светлая колея
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 4;
    for (let i = 0; i < towers.length; i++) {
      for (let j = i + 1; j < towers.length; j++) {
        const t1 = towers[i];
        const t2 = towers[j];
        const dist = Math.hypot(t1.x - t2.x, t1.y - t2.y);
        if (dist < 480) {
          ctx.beginPath();
          ctx.moveTo(t1.x, t1.y);
          ctx.lineTo(t2.x, t2.y);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  private renderDefenseRadii(): void {
    const ctx = this.ctx;
    const towers = this.engine.towers;
    const selected = this.engine.selectedTowerIds;

    for (const t of towers) {
      if (t.owner === 'neutral') continue;
      const tier = getTowerTier(t.level);
      if (tier.shootRadius <= 0) continue;

      const isSelected = selected.has(t.id);
      // Показываем радиус если выбрано, или включена общая настройка
      if (isSelected || this.showDefenseRadius) {
        ctx.save();
        const ownerCfg = GAME_CONFIG.OWNERS[t.owner];
        ctx.fillStyle = ownerCfg.glowColor.replace('0.4', isSelected ? '0.2' : '0.07');
        ctx.strokeStyle = ownerCfg.color;
        ctx.lineWidth = isSelected ? 2 : 1;
        ctx.setLineDash([6, 6]);

        ctx.beginPath();
        ctx.arc(t.x, t.y, tier.shootRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  private renderMines(): void {
    const ctx = this.ctx;
    for (const m of this.engine.mines) {
      if (!m.active) continue;
      const ownerCfg = GAME_CONFIG.OWNERS[m.owner];
      const pulse = 0.5 + 0.5 * Math.sin(m.pulsePhase);

      ctx.save();
      // Пульсирующая зона срабатывания
      ctx.strokeStyle = ownerCfg.color;
      ctx.globalAlpha = 0.22 + pulse * 0.25;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.triggerRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Корпус мины
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(m.x, m.y, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Индикатор владельца в центре мины
      ctx.fillStyle = pulse > 0.5 ? '#ef4444' : ownerCfg.color;
      ctx.beginPath();
      ctx.arc(m.x, m.y, 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  private renderDragLines(): void {
    const ctx = this.ctx;
    const dragPos = this.engine.dragCurrentPos;
    if (!dragPos || this.engine.selectedTowerIds.size === 0) return;

    const playerCfg = GAME_CONFIG.OWNERS.player;
    ctx.save();

    for (const fromId of this.engine.selectedTowerIds) {
      const fromTower = this.engine.towers.find(t => t.id === fromId);
      if (!fromTower) continue;

      const count = Math.floor(fromTower.garrison * this.engine.sendRatio);
      const angle = Math.atan2(dragPos.y - fromTower.y, dragPos.x - fromTower.x);
      const dist = Math.hypot(dragPos.x - fromTower.x, dragPos.y - fromTower.y);

      // Светящаяся стрелка
      ctx.strokeStyle = playerCfg.color;
      ctx.lineWidth = 6;
      ctx.shadowColor = '#60a5fa';
      ctx.shadowBlur = 12;

      ctx.beginPath();
      ctx.moveTo(fromTower.x, fromTower.y);
      ctx.lineTo(dragPos.x, dragPos.y);
      ctx.stroke();

      // Наконечник стрелки
      if (dist > 30) {
        ctx.fillStyle = playerCfg.color;
        ctx.beginPath();
        ctx.moveTo(dragPos.x, dragPos.y);
        ctx.lineTo(dragPos.x - 18 * Math.cos(angle - 0.4), dragPos.y - 18 * Math.sin(angle - 0.4));
        ctx.lineTo(dragPos.x - 18 * Math.cos(angle + 0.4), dragPos.y - 18 * Math.sin(angle + 0.4));
        ctx.closePath();
        ctx.fill();
      }

      // Бейдж с числом солдат по центру линии
      if (dist > 80 && count > 0) {
        const midX = (fromTower.x + dragPos.x) / 2;
        const midY = (fromTower.y + dragPos.y) / 2;

        ctx.shadowBlur = 0;
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.roundRect(midX - 22, midY - 14, 44, 28, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 15px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`+${count}`, midX, midY + 1);
      }
    }

    ctx.restore();
  }

  // --- Отрисовка башен ---

  private renderTowers(): void {
    const ctx = this.ctx;
    const towers = this.engine.towers;
    const selected = this.engine.selectedTowerIds;

    for (const t of towers) {
      const tier = getTowerTier(t.level);
      const ownerCfg = GAME_CONFIG.OWNERS[t.owner];
      const isSelected = selected.has(t.id);

      const radius = this.getTowerDrawRadius(t);

      ctx.save();

      // Волна захвата
      if (t.captureWave) {
        ctx.save();
        const waveOwner = GAME_CONFIG.OWNERS[t.captureWave.owner];
        ctx.strokeStyle = waveOwner.color;
        ctx.lineWidth = 4;
        ctx.globalAlpha = t.captureWave.alpha;
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.captureWave.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Вспышка повышения уровня
      if (t.levelUpFlash && t.levelUpFlash > 0) {
        ctx.save();
        ctx.fillStyle = `rgba(250, 204, 21, ${t.levelUpFlash * 0.4})`;
        ctx.beginPath();
        ctx.arc(t.x, t.y, radius + 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Ореол выбора башни игроком
      if (isSelected) {
        ctx.save();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 5;
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.arc(t.x, t.y, radius + 10, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Тень башни
      ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
      ctx.beginPath();
      ctx.ellipse(t.x + 4, t.y + radius * 0.7, radius * 1.1, radius * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Внешнее кольцо фундамента
      ctx.fillStyle = ownerCfg.darkColor;
      ctx.strokeStyle = isSelected ? '#ffffff' : ownerCfg.lightColor;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(t.x, t.y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Внутренний корпус башни
      ctx.fillStyle = ownerCfg.color;
      ctx.beginPath();
      ctx.arc(t.x, t.y, radius - 6, 0, Math.PI * 2);
      ctx.fill();

      // Визуальные элементы ярусов башни
      this.drawTierDetails(ctx, t, tier.tier, radius);

      // Центральный значок команды / форма для дальтоников
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.beginPath();
      ctx.arc(t.x, t.y, radius * 0.56, 0, Math.PI * 2);
      ctx.fill();

      // Крупное число гарнизона над центром башни
      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${Math.round(radius * 0.54)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(Math.floor(t.garrison).toString(), t.x, t.y + 1);

      // Иконка типа башни (Кузница, Стена, Сокровищница)
      if (t.type !== 'standard') {
        ctx.fillStyle = '#facc15';
        ctx.font = `${Math.round(15 * this.mobileBoost)}px sans-serif`;
        const typeIcon = t.type === 'forge' ? '⚒️' : t.type === 'wall' ? '🛡️' : '💎';
        ctx.fillText(typeIcon, t.x, t.y + radius + 16);
      }

      // Плашка уровня сверху башни (с символом команды)
      const badgeW = Math.round(68 * Math.max(1, this.mobileBoost * 0.92));
      const badgeH = Math.round(22 * Math.max(1, this.mobileBoost * 0.92));
      const levelY = t.y - radius - badgeH * 0.72;
      const isMax = t.level >= this.engine.maxTowerLevel;

      ctx.fillStyle = isMax ? '#dc2626' : '#1e293b';
      ctx.strokeStyle = isMax ? '#fef08a' : ownerCfg.color;
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.roundRect(t.x - badgeW / 2, levelY - badgeH / 2, badgeW, badgeH, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isMax ? '#fef08a' : '#f8fafc';
      ctx.font = `bold ${Math.round(12 * Math.max(1, this.mobileBoost * 0.92))}px sans-serif`;
      ctx.fillText(`${ownerCfg.symbolText} ${isMax ? 'MAX' : `Ур.${t.level}`}`, t.x, levelY + 1);

      ctx.restore();
    }
  }

  private drawTierDetails(ctx: CanvasRenderingContext2D, tower: Tower, tierNum: number, r: number): void {
    ctx.save();

    if (tierNum === 1) {
      // Хижина: 4 деревянные балки по кругу
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 3;
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 2) {
        ctx.beginPath();
        ctx.moveTo(tower.x + Math.cos(a) * (r * 0.45), tower.y + Math.sin(a) * (r * 0.45));
        ctx.lineTo(tower.x + Math.cos(a) * (r * 0.85), tower.y + Math.sin(a) * (r * 0.85));
        ctx.stroke();
      }
    } else if (tierNum === 2) {
      // Каменная башня: 6 зубцов battlements
      ctx.fillStyle = '#cbd5e1';
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 3) {
        const bx = tower.x + Math.cos(a) * (r - 3);
        const by = tower.y + Math.sin(a) * (r - 3);
        ctx.beginPath();
        ctx.arc(bx, by, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (tierNum === 3) {
      // Крепость: 8 зубцов + направляющие баллисты
      ctx.fillStyle = '#e2e8f0';
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
        const bx = tower.x + Math.cos(a) * (r - 3);
        const by = tower.y + Math.sin(a) * (r - 3);
        ctx.beginPath();
        ctx.arc(bx, by, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(tower.x, tower.y);
      ctx.lineTo(tower.x, tower.y - r * 0.9);
      ctx.stroke();
    } else if (tierNum === 4) {
      // Цитадель (30 Ур.): золотые пики и корона
      ctx.fillStyle = '#facc15';
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 6) {
        const bx = tower.x + Math.cos(a) * (r - 2);
        const by = tower.y + Math.sin(a) * (r - 2);
        ctx.beginPath();
        ctx.arc(bx, by, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(tower.x, tower.y, r * 0.8, 0, Math.PI * 2);
      ctx.stroke();
    } else if (tierNum === 5) {
      // Ярус 5 (35–44): Пулемётный ДОТ — стальные бронеплиты и спаренные стволы
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 3;
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 2) {
        ctx.beginPath();
        ctx.moveTo(tower.x + Math.cos(a) * (r * 0.55), tower.y + Math.sin(a) * (r * 0.55));
        ctx.lineTo(tower.x + Math.cos(a) * r, tower.y + Math.sin(a) * r);
        ctx.stroke();
      }
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(tower.x - 5, tower.y - r * 0.5);
      ctx.lineTo(tower.x - 5, tower.y - r * 1.05);
      ctx.moveTo(tower.x + 5, tower.y - r * 0.5);
      ctx.lineTo(tower.x + 5, tower.y - r * 1.05);
      ctx.stroke();
    } else if (tierNum === 6) {
      // Ярус 6 (45–52): Пушечный бастион + мины — 8 стальных заклёпок и ствол орудия
      ctx.fillStyle = '#f59e0b';
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
        const bx = tower.x + Math.cos(a) * (r - 3);
        const by = tower.y + Math.sin(a) * (r - 3);
        ctx.beginPath();
        ctx.arc(bx, by, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(tower.x, tower.y);
      ctx.lineTo(tower.x, tower.y - r * 1.08);
      ctx.stroke();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(tower.x, tower.y, r * 0.82, 0, Math.PI * 2);
      ctx.stroke();
    } else if (tierNum === 7) {
      // Ярус 7 (53–60): Башня Тесла — электрические кольца-катушки и голубое свечение
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(tower.x, tower.y, r * 0.84, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#e0f2fe';
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 3) {
        const bx = tower.x + Math.cos(a) * (r - 2);
        const by = tower.y + Math.sin(a) * (r - 2);
        ctx.beginPath();
        ctx.arc(bx, by, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (tierNum === 8) {
      // Ярус 8 (61–79): Ракетная батарея — 4 пусковые шахты и оранжевый периметр
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(tower.x, tower.y, r * 0.85, 0, Math.PI * 2);
      ctx.stroke();

      for (let a = Math.PI / 4; a < Math.PI * 2; a += Math.PI / 2) {
        const px = tower.x + Math.cos(a) * (r * 0.72);
        const py = tower.y + Math.sin(a) * (r * 0.72);
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#fb923c';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px, py, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(px, py, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Ярус 9 (80–100): Лазерный обелиск — алое излучающее кольцо и 8 кристаллов фокусировки
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 3.5;
      ctx.shadowColor = '#f43f5e';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(tower.x, tower.y, r * 0.86, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#fda4af';
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
        const bx = tower.x + Math.cos(a) * (r - 2);
        const by = tower.y + Math.sin(a) * (r - 2);
        ctx.beginPath();
        ctx.arc(bx, by, 5.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  // --- Отрисовка солдат ---

  private renderSoldiers(): void {
    const ctx = this.ctx;
    const soldiers = this.engine.soldiers;

    for (const s of soldiers) {
      if (!s.active) continue;

      const ownerCfg = GAME_CONFIG.OWNERS[s.owner];
      // Анимация шага (покачивание)
      const bob = Math.sin(s.progress * 35) * 2;
      const angle = Math.atan2(s.targetY - s.startY, s.targetX - s.startX);

      ctx.save();
      ctx.translate(s.x, s.y + bob);

      // Тень солдата
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.beginPath();
      ctx.ellipse(0, 4, 6, 3, 0, 0, Math.PI * 2);
      ctx.fill();

      // Тело солдата
      ctx.rotate(angle);

      // Щит / доспех в зависимости от уровня башни и брони
      const isVanguard = s.hp >= 3;
      const isArmored = s.hp === 2;
      const isHighTier = s.originLevel >= 15;
      const baseSoldier = isVanguard ? 8.2 : isArmored ? 7.4 : isHighTier ? 6.8 : 5.6;
      const soldierSize = baseSoldier * Math.max(1, this.mobileBoost * 0.92);

      // Энергощит (авангард 3 HP) или золотой щит (штурмовик 2 HP)
      if (isVanguard) {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, soldierSize + 3, 0, Math.PI * 2);
        ctx.stroke();
      } else if (isArmored) {
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, soldierSize + 2.5, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = ownerCfg.color;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;

      ctx.beginPath();
      ctx.arc(0, 0, soldierSize, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Шлем с забралом
      ctx.fillStyle = isVanguard ? '#bae6fd' : isArmored ? '#fef08a' : isHighTier ? '#facc15' : '#0f172a';
      ctx.beginPath();
      ctx.arc(2, 0, 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  // --- Отрисовка снарядов ---

  private renderProjectiles(): void {
    const ctx = this.ctx;
    const projs = this.engine.projectiles;

    for (const p of projs) {
      if (!p.active) continue;

      const angle = Math.atan2(p.targetY - p.startY, p.targetX - p.startX);

      ctx.save();
      ctx.translate(p.currentX, p.currentY);
      ctx.rotate(angle);

      if (p.type === 'arrow') {
        // Стрела: древко, оперение, стальной наконечник
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-12, 0);
        ctx.lineTo(8, 0);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(8, 0);
        ctx.lineTo(2, -3);
        ctx.lineTo(2, 3);
        ctx.closePath();
        ctx.fill();
      } else if (p.type === 'spear') {
        // Копьё баллисты: длинное, тяжелое
        ctx.strokeStyle = '#93c5fd';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-18, 0);
        ctx.lineTo(12, 0);
        ctx.stroke();

        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.moveTo(14, 0);
        ctx.lineTo(5, -4);
        ctx.lineTo(5, 4);
        ctx.closePath();
        ctx.fill();
      } else if (p.type === 'boulder') {
        // Валун катапульты
        ctx.fillStyle = '#78716c';
        ctx.strokeStyle = '#44403c';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ea580c';
        ctx.beginPath();
        ctx.arc(-8, 0, 4, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'bullet') {
        // Трассирующая пулемётная пуля
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-10, 0);
        ctx.lineTo(6, 0);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(6, 0, 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'cannonball') {
        // Тяжелое пушечное ядро с огненным хвостом
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(-10, 0, 5, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'missile') {
        // Самонаводящаяся ракета с реактивным факелом
        ctx.fillStyle = '#fb923c';
        ctx.beginPath();
        ctx.arc(-11, 0, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-8, -3.5, 16, 7, 3);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.moveTo(11, 0);
        ctx.lineTo(5, -4);
        ctx.lineTo(5, 4);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  // --- Отрисовка цепных молний Теслы и лучей Лазера ---

  private renderLightningBolts(): void {
    const ctx = this.ctx;
    for (const bolt of this.engine.lightningBolts) {
      if (!bolt.active || bolt.points.length < 2) continue;

      ctx.save();
      ctx.globalAlpha = Math.max(0, bolt.life);
      ctx.strokeStyle = bolt.color;
      ctx.lineWidth = bolt.isLaser ? 5.5 : 4;
      ctx.shadowColor = bolt.color;
      ctx.shadowBlur = bolt.isLaser ? 18 : 14;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.beginPath();
      ctx.moveTo(bolt.points[0].x, bolt.points[0].y);
      for (let i = 1; i < bolt.points.length; i++) {
        const prev = bolt.points[i - 1];
        const curr = bolt.points[i];
        if (!bolt.isLaser) {
          const midX = (prev.x + curr.x) / 2 + (Math.random() - 0.5) * 16;
          const midY = (prev.y + curr.y) / 2 + (Math.random() - 0.5) * 16;
          ctx.lineTo(midX, midY);
        }
        ctx.lineTo(curr.x, curr.y);
      }
      ctx.stroke();

      // Внутренняя белая сердцевина молнии / лазера
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = bolt.isLaser ? 2.2 : 1.6;
      ctx.shadowBlur = 0;
      ctx.stroke();

      ctx.restore();
    }
  }

  // --- Отрисовка частиц ---

  private renderParticles(): void {
    const ctx = this.ctx;
    const particles = this.engine.particles;

    for (const p of particles) {
      if (!p.active) continue;

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);

      if (p.shape === 'ring') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1.15 - p.life * 0.7), 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.shape === 'star') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'debris') {
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }
}
