import { CampaignLevelConfig, Difficulty, OwnerId, TowerType } from './types';

interface GenerateOptions {
  botCount: 1 | 2 | 3;
  difficulty: Difficulty;
  towerDensity?: 'sparse' | 'normal' | 'dense';
  epoch?: 1 | 2 | 3;
}

/**
 * Процедурный генератор честных симметричных карт для Быстрой игры
 */
export function generateQuickGameMap(options: GenerateOptions): CampaignLevelConfig {
  const { botCount, difficulty, towerDensity = 'normal', epoch = 1 } = options;
  const isEpoch2 = epoch === 2;
  const isEpoch3 = epoch === 3;

  const totalTowers = towerDensity === 'sparse' ? 6 + botCount * 2 : towerDensity === 'dense' ? 12 + botCount * 2 : 8 + botCount * 2;

  // Центральная точка (500, 500)
  const cx = 500;
  const cy = 500;

  // Все стороны: игрок + боты
  const factions: OwnerId[] = ['player'];
  if (botCount >= 1) factions.push('bot1');
  if (botCount >= 2) factions.push('bot2');
  if (botCount >= 3) factions.push('bot3');

  const generatedTowers: CampaignLevelConfig['towers'] = [];

  // Расставляем стартовые базы симметрично по окружности
  const baseRadius = 380;
  const baseAngleStep = (Math.PI * 2) / factions.length;
  // Игрок всегда снизу (угол Math.PI / 2)
  const playerOffsetAngle = Math.PI / 2;

  factions.forEach((faction, idx) => {
    const angle = playerOffsetAngle + idx * baseAngleStep;
    const x = Math.round(cx + Math.cos(angle) * baseRadius);
    const y = Math.round(cy + Math.sin(angle) * baseRadius);

    generatedTowers.push({
      x: Math.max(160, Math.min(840, x)),
      y: Math.max(160, Math.min(840, y)),
      owner: faction,
      garrison: isEpoch3 ? 140 : isEpoch2 ? 75 : 25,
      level: isEpoch3 ? 72 : isEpoch2 ? 38 : 3,
      type: 'standard',
    });
  });

  // Центральная нейтральная башня (особая: кузница, стена или сокровищница)
  const centerTypes: TowerType[] = ['treasure', 'forge', 'wall'];
  const chosenCenterType = centerTypes[Math.floor(Math.random() * centerTypes.length)];
  generatedTowers.push({
    x: cx,
    y: cy,
    owner: 'neutral',
    garrison: isEpoch3
      ? chosenCenterType === 'treasure' ? 165 : 130
      : isEpoch2
      ? chosenCenterType === 'treasure' ? 95 : 70
      : chosenCenterType === 'treasure' ? 40 : 25,
    level: isEpoch3
      ? chosenCenterType === 'treasure' ? 82 : 75
      : isEpoch2
      ? chosenCenterType === 'treasure' ? 44 : 40
      : chosenCenterType === 'treasure' ? 6 : 4,
    type: chosenCenterType,
  });

  // Добавляем симметричные кольца нейтральных башен
  const neutralRemaining = totalTowers - generatedTowers.length;
  const rings = Math.ceil(neutralRemaining / factions.length);
  const ringRadius = 220;

  let addedNeutral = 0;
  for (let r = 1; r <= rings && addedNeutral < neutralRemaining; r++) {
    const ringAngleOffset = (Math.PI / factions.length) * (r % 2 === 1 ? 1 : 0.5);

    for (let f = 0; f < factions.length && addedNeutral < neutralRemaining; f++) {
      const angle = playerOffsetAngle + f * baseAngleStep + ringAngleOffset;
      const dist = ringRadius * (0.8 + 0.3 * (r / rings));
      const x = Math.round(cx + Math.cos(angle) * dist);
      const y = Math.round(cy + Math.sin(angle) * dist);

      // Проверка на минимальную дистанцию между башнями (не менее 130 пикселей)
      const isTooClose = generatedTowers.some(t => {
        const dx = t.x - x;
        const dy = t.y - y;
        return Math.hypot(dx, dy) < 130;
      });

      if (!isTooClose) {
        // 25% шанс кузницы или стены
        let nType: TowerType = 'standard';
        const rand = Math.random();
        if (rand < 0.15) nType = 'forge';
        else if (rand < 0.25) nType = 'wall';

        generatedTowers.push({
          x: Math.max(160, Math.min(840, x)),
          y: Math.max(160, Math.min(840, y)),
          owner: 'neutral',
          garrison: isEpoch3
            ? 95 + Math.floor(Math.random() * 30)
            : isEpoch2
            ? 45 + Math.floor(Math.random() * 20)
            : 12 + Math.floor(Math.random() * 8),
          level: isEpoch3
            ? 62 + Math.floor(Math.random() * 8)
            : isEpoch2
            ? 32 + Math.floor(Math.random() * 5)
            : 1 + Math.floor(Math.random() * 3),
          type: nType,
        });
        addedNeutral++;
      }
    }
  }

  const biomes: CampaignLevelConfig['biome'][] = isEpoch3
    ? ['orbital', 'void']
    : isEpoch2
    ? ['industrial', 'cyber']
    : ['meadow', 'desert', 'snow', 'lava'];
  const randomBiome = biomes[Math.floor(Math.random() * biomes.length)];

  return {
    id: 999,
    name: isEpoch3
      ? `Эпоха III: Быстрая битва (${factions.length} армии)`
      : isEpoch2
      ? `Эпоха II: Быстрая битва (${factions.length} армии)`
      : `Случайная битва (${factions.length} армии)`,
    biome: randomBiome,
    difficulty,
    epoch,
    maxTowerLevel: isEpoch3 ? 100 : isEpoch2 ? 60 : 30,
    timeLimit2Stars: isEpoch3 ? 95 : isEpoch2 ? 75 : 60,
    description: `Симметричная карта с ${generatedTowers.length} башнями против ${botCount} соперников.`,
    towers: generatedTowers,
  };
}
