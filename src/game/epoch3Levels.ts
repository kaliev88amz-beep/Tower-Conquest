import { CampaignLevelConfig, Difficulty, OwnerId, TowerType } from './types';

interface Epoch3Blueprint {
  id: number;
  name: string;
  description: string;
  difficulty: Difficulty;
  isBoss?: boolean;
  timeLimit2Stars: number;
  layout:
    | 'duel'
    | 'triangle'
    | 'diamond'
    | 'cross'
    | 'siege'
    | 'citadel'
    | 'fourway'
    | 'corridor'
    | 'ring'
    | 'boss';
  baseLevel: number;
  baseGarrison: number;
}

function buildEpoch3Towers(bp: Epoch3Blueprint): CampaignLevelConfig['towers'] {
  const L = bp.baseLevel;
  const G = bp.baseGarrison;
  const isFinal = bp.id >= 81;
  const nL = Math.max(45, L - 6);
  const nG = Math.round(G * 0.72);
  const bL = Math.min(isFinal ? 100 : 80, L + (bp.isBoss ? 5 : 2));
  const bG = Math.round(G * (bp.isBoss ? 1.15 : 1.03));

  const t = (
    x: number,
    y: number,
    owner: OwnerId,
    level: number,
    garrison: number,
    type: TowerType = 'standard'
  ) => ({
    x,
    y,
    owner,
    level: Math.min(isFinal ? 100 : 80, Math.max(1, level)),
    garrison,
    type,
  });

  switch (bp.layout) {
    case 'duel':
      return [
        t(220, 820, 'player', L, G),
        t(520, 830, 'player', L - 2, G - 10, 'forge'),
        t(500, 500, 'neutral', nL + 2, nG + 10, 'treasure'),
        t(230, 480, 'neutral', nL, nG),
        t(770, 520, 'neutral', nL, nG, 'wall'),
        t(760, 200, 'bot1', bL, bG),
        t(460, 200, 'bot1', L - 1, G - 5),
      ];
    case 'triangle':
      return [
        t(500, 850, 'player', L, G),
        t(260, 820, 'player', L - 2, G - 12, 'forge'),
        t(320, 540, 'neutral', nL, nG),
        t(680, 540, 'neutral', nL, nG),
        t(500, 420, 'neutral', nL + 3, nG + 12, 'wall'),
        t(220, 220, 'bot1', bL, bG),
        t(780, 220, 'bot2', bL, bG),
      ];
    case 'diamond':
      return [
        t(220, 840, 'player', L, G),
        t(520, 850, 'player', L - 1, G - 8),
        t(180, 520, 'neutral', nL + 1, nG, 'forge'),
        t(500, 500, 'neutral', nL + 4, nG + 15, 'treasure'),
        t(820, 520, 'neutral', nL + 1, nG, 'forge'),
        t(260, 200, 'bot1', bL, bG),
        t(740, 200, 'bot2', bL, bG),
      ];
    case 'cross':
      return [
        t(500, 860, 'player', L + 1, G + 5),
        t(220, 740, 'player', L - 2, G - 10, 'forge'),
        t(780, 740, 'neutral', nL, nG, 'wall'),
        t(500, 500, 'neutral', nL + 3, nG + 10, 'forge'),
        t(200, 360, 'bot1', bL - 1, bG - 5),
        t(800, 360, 'bot2', bL - 1, bG - 5),
        t(500, 160, 'bot3', bL, bG),
      ];
    case 'siege':
      return [
        t(200, 850, 'player', L, G),
        t(500, 850, 'player', L, G, 'forge'),
        t(800, 850, 'player', L - 2, G - 10),
        t(340, 580, 'neutral', nL + 2, nG + 5, 'wall'),
        t(660, 580, 'neutral', nL + 2, nG + 5, 'wall'),
        t(500, 420, 'neutral', nL + 3, nG + 10, 'forge'),
        t(280, 200, 'bot1', bL, bG),
        t(720, 200, 'bot2', bL, bG),
      ];
    case 'citadel':
      return [
        t(500, 520, 'player', L + 2, G + 15),
        t(500, 780, 'player', L - 1, G - 5, 'forge'),
        t(200, 780, 'bot1', bL - 2, bG - 10),
        t(800, 780, 'bot2', bL - 2, bG - 10),
        t(220, 220, 'bot3', bL, bG),
        t(780, 220, 'bot1', bL, bG),
        t(500, 220, 'neutral', nL + 2, nG + 8, 'wall'),
      ];
    case 'fourway':
      return [
        t(200, 840, 'player', L, G),
        t(460, 840, 'player', L - 2, G - 10, 'forge'),
        t(800, 820, 'bot3', bL - 2, bG - 8),
        t(200, 200, 'bot1', bL, bG),
        t(800, 200, 'bot2', bL, bG),
        t(500, 500, 'neutral', nL + 4, nG + 15, 'treasure'),
        t(260, 520, 'neutral', nL, nG),
        t(740, 520, 'neutral', nL, nG, 'forge'),
      ];
    case 'corridor':
      return [
        t(180, 840, 'player', L, G),
        t(420, 820, 'player', L - 1, G - 8, 'forge'),
        t(320, 600, 'neutral', nL, nG),
        t(680, 600, 'neutral', nL, nG, 'wall'),
        t(500, 480, 'neutral', nL + 3, nG + 12, 'forge'),
        t(320, 320, 'neutral', nL + 1, nG),
        t(680, 320, 'bot2', bL - 1, bG - 5),
        t(820, 180, 'bot1', bL, bG),
      ];
    case 'ring':
      return [
        t(200, 850, 'player', L, G),
        t(500, 860, 'player', L, G, 'forge'),
        t(800, 850, 'player', L - 2, G - 10),
        t(180, 500, 'neutral', nL + 2, nG + 6, 'treasure'),
        t(820, 500, 'neutral', nL + 2, nG + 6, 'treasure'),
        t(500, 500, 'neutral', nL + 4, nG + 16, 'wall'),
        t(240, 200, 'bot1', bL, bG),
        t(760, 200, 'bot2', bL, bG),
        t(500, 160, 'bot3', bL - 1, bG - 5),
      ];
    case 'boss':
      return [
        t(200, 860, 'player', L, G),
        t(500, 870, 'player', L + 1, G + 5, 'forge'),
        t(800, 860, 'player', L - 1, G - 5),
        t(180, 540, 'neutral', nL + 2, nG + 8, 'forge'),
        t(820, 540, 'neutral', nL + 2, nG + 8, 'forge'),
        t(360, 460, 'neutral', nL + 3, nG + 12, 'wall'),
        t(640, 460, 'neutral', nL + 3, nG + 12, 'wall'),
        t(240, 240, 'bot1', bL - 2, bG - 5),
        t(760, 240, 'bot1', bL - 2, bG - 5),
        t(500, 150, 'bot1', isFinal ? 100 : 80, bG + 25),
      ];
  }
}

const EPOCH3_BLUEPRINTS: Epoch3Blueprint[] = [
  // ГЛАВА 7: ОРБИТАЛЬНАЯ ПЛАТФОРМА (Уровни 61 - 80, предел 80, Ракетные батареи)
  { id: 61, name: 'Орбитальный шлюз', description: 'Добро пожаловать в Эпоху III! Башни 61+ уровня открывают самонаводящиеся ракетные батареи.', difficulty: 'medium', timeLimit2Stars: 85, layout: 'duel', baseLevel: 61, baseGarrison: 120 },
  { id: 62, name: 'Стартовая площадка', description: 'Захватите центральную сокровищницу, чтобы быстрее прокачать ракетные шахты.', difficulty: 'medium', timeLimit2Stars: 85, layout: 'triangle', baseLevel: 62, baseGarrison: 122 },
  { id: 63, name: 'Пояс астероидов', description: 'Симметричные кузницы по флангам дают приток элитных штурмовиков.', difficulty: 'medium', timeLimit2Stars: 90, layout: 'diamond', baseLevel: 63, baseGarrison: 125 },
  { id: 64, name: 'Станция «Восток»', description: 'Тройное противостояние на верхней палубе. Берегите гарнизон от взрывов ракет.', difficulty: 'medium', timeLimit2Stars: 90, layout: 'cross', baseLevel: 64, baseGarrison: 128 },
  { id: 65, name: 'Тяжёлый залп', description: 'Оборонительные стены сдерживают первый натиск — копите ударный кулак.', difficulty: 'medium', timeLimit2Stars: 90, layout: 'siege', baseLevel: 65, baseGarrison: 130 },
  { id: 66, name: 'Командный мостик', description: 'Оборона в центре орбитального сектора против трёх сторон.', difficulty: 'hard', timeLimit2Stars: 95, layout: 'citadel', baseLevel: 66, baseGarrison: 132 },
  { id: 67, name: 'Четыре сектора', description: 'Четыре армии делят орбитальное кольцо. Действуйте быстро по краям.', difficulty: 'hard', timeLimit2Stars: 95, layout: 'fourway', baseLevel: 67, baseGarrison: 135 },
  { id: 68, name: 'Реактивный коридор', description: 'Диагональный прорыв через укреплённые заслоны противника.', difficulty: 'hard', timeLimit2Stars: 95, layout: 'corridor', baseLevel: 68, baseGarrison: 138 },
  { id: 69, name: 'Гравитационный колодец', description: 'Две фланговые сокровищницы определяют господство в секторе.', difficulty: 'hard', timeLimit2Stars: 95, layout: 'ring', baseLevel: 69, baseGarrison: 140 },
  { id: 70, name: 'Ракетный барьер', description: 'Высокоуровневые ракетные батареи врага бьют по площади. Атакуйте с 3 башен сразу.', difficulty: 'hard', timeLimit2Stars: 100, layout: 'siege', baseLevel: 70, baseGarrison: 142 },
  { id: 71, name: 'Спутниковая сеть', description: 'Контролируйте центральный узел, чтобы отрезать вражеские подкрепления.', difficulty: 'hard', timeLimit2Stars: 100, layout: 'diamond', baseLevel: 71, baseGarrison: 145 },
  { id: 72, name: 'Огненная траектория', description: 'Вражеские боты активно перебрасывают силы к передовой.', difficulty: 'hard', timeLimit2Stars: 100, layout: 'triangle', baseLevel: 72, baseGarrison: 148 },
  { id: 73, name: 'Космический док', description: 'Длинная дуэль за ключевую кузницу в сердце станции.', difficulty: 'hard', timeLimit2Stars: 100, layout: 'duel', baseLevel: 73, baseGarrison: 150 },
  { id: 74, name: 'Минная орбита', description: 'Осторожнее с минными полями на подходах к вражеским башням!', difficulty: 'hard', timeLimit2Stars: 105, layout: 'corridor', baseLevel: 74, baseGarrison: 152 },
  { id: 75, name: 'Авангард 75', description: 'Начиная с 75 уровня башни выпускают тяжёлый авангард (3 HP)!', difficulty: 'hard', timeLimit2Stars: 105, layout: 'cross', baseLevel: 75, baseGarrison: 155 },
  { id: 76, name: 'Крепость Зенит', description: 'Прорыв через двойную линию бастионов с поддержкой кузниц.', difficulty: 'hard', timeLimit2Stars: 105, layout: 'siege', baseLevel: 76, baseGarrison: 158 },
  { id: 77, name: 'Перехватчик', description: 'Четырёхсторонний бой за орбитальную сокровищницу.', difficulty: 'expert', timeLimit2Stars: 110, layout: 'fourway', baseLevel: 77, baseGarrison: 160 },
  { id: 78, name: 'Звёздный щит', description: 'Удержите центральный плацдарм под перекрёстным огнём ракет.', difficulty: 'expert', timeLimit2Stars: 110, layout: 'citadel', baseLevel: 78, baseGarrison: 162 },
  { id: 79, name: 'Преддверие Обелиска', description: 'Последний рубеж перед выходом на 80-й уровень и лазерные технологии.', difficulty: 'expert', timeLimit2Stars: 110, layout: 'ring', baseLevel: 79, baseGarrison: 165 },
  { id: 80, name: 'Босс: Командующий Орбитой', description: 'БОСС ГЛАВЫ 7! Командующий защищён ракетными батареями 80-го уровня и лазером!', difficulty: 'expert', isBoss: true, timeLimit2Stars: 120, layout: 'boss', baseLevel: 77, baseGarrison: 170 },

  // ГЛАВА 8: КВАНТОВАЯ БЕЗДНА (Уровни 81 - 100, предел 100, Лазерные обелиски)
  { id: 81, name: 'Порог Бездны', description: 'Начало финальной главы! Прокачайте башни до 80+ для активации Лазерного обелиска.', difficulty: 'medium', timeLimit2Stars: 95, layout: 'duel', baseLevel: 81, baseGarrison: 172 },
  { id: 82, name: 'Фотонный шторм', description: 'Лазеры прожигают броню колонн насквозь — бейте синхронно с нескольких направлений.', difficulty: 'hard', timeLimit2Stars: 100, layout: 'triangle', baseLevel: 82, baseGarrison: 175 },
  { id: 83, name: 'Кристальная решётка', description: 'Захватите боковые кузницы для массового выпуска авангарда 3 HP.', difficulty: 'hard', timeLimit2Stars: 100, layout: 'diamond', baseLevel: 83, baseGarrison: 178 },
  { id: 84, name: 'Сингулярность', description: 'Три вражеские армии сходятся в центре квантового поля.', difficulty: 'hard', timeLimit2Stars: 105, layout: 'cross', baseLevel: 84, baseGarrison: 180 },
  { id: 85, name: 'Линия Омега', description: 'Штурмуйте двойные укрепления лазерных обелисков единой волной.', difficulty: 'hard', timeLimit2Stars: 105, layout: 'siege', baseLevel: 85, baseGarrison: 182 },
  { id: 86, name: 'Бастион пустоты', description: 'Оборона центральной цитадели в окружении квантовых легионов.', difficulty: 'hard', timeLimit2Stars: 105, layout: 'citadel', baseLevel: 86, baseGarrison: 185 },
  { id: 87, name: 'Квантовый перекрёсток', description: 'Четыре фракции сражаются за главную сокровищницу бездны.', difficulty: 'hard', timeLimit2Stars: 110, layout: 'fourway', baseLevel: 87, baseGarrison: 188 },
  { id: 88, name: 'Луч заката', description: 'Проложите маршрут через минные заграждения и перекрёстные лучи.', difficulty: 'hard', timeLimit2Stars: 110, layout: 'corridor', baseLevel: 88, baseGarrison: 190 },
  { id: 89, name: 'Хроно-кольцо', description: 'Большая арена с двумя сокровищницами. Не отдавайте центр!', difficulty: 'hard', timeLimit2Stars: 110, layout: 'ring', baseLevel: 89, baseGarrison: 192 },
  { id: 90, name: 'Обелиск Тьмы', description: 'Враг накопил мощные гарнизоны на 90+ уровне. Используйте 100% отправку.', difficulty: 'expert', timeLimit2Stars: 115, layout: 'siege', baseLevel: 90, baseGarrison: 195 },
  { id: 91, name: 'Матрица удара', description: 'Быстрые бои элитных отрядов авангарда по всей ширине карты.', difficulty: 'expert', timeLimit2Stars: 115, layout: 'diamond', baseLevel: 91, baseGarrison: 198 },
  { id: 92, name: 'Спектр титанов', description: 'Два сильных союзных бота не оставляют права на ошибку.', difficulty: 'expert', timeLimit2Stars: 115, layout: 'triangle', baseLevel: 92, baseGarrison: 200 },
  { id: 93, name: 'Горизонт событий', description: 'Решающая битва за контроль над центральной сокровищницей.', difficulty: 'expert', timeLimit2Stars: 115, layout: 'duel', baseLevel: 93, baseGarrison: 202 },
  { id: 94, name: 'Тёмная материя', description: 'Длинный прорыв сквозь цепочку укреплённых лазерных башен.', difficulty: 'expert', timeLimit2Stars: 120, layout: 'corridor', baseLevel: 94, baseGarrison: 205 },
  { id: 95, name: 'Гиперпрыжок', description: 'Три фронта одновременно — комбинируйте 50% защиту и 100% штурм.', difficulty: 'expert', timeLimit2Stars: 120, layout: 'cross', baseLevel: 95, baseGarrison: 208 },
  { id: 96, name: 'Цитадель Вечности', description: 'Выдержите осаду с четырёх сторон в сердце Квантовой бездны.', difficulty: 'expert', timeLimit2Stars: 120, layout: 'citadel', baseLevel: 96, baseGarrison: 210 },
  { id: 97, name: 'Четыре стихии', description: 'Хаос четырёх армий 97+ уровня. Захватите кузницы первым!', difficulty: 'expert', timeLimit2Stars: 125, layout: 'fourway', baseLevel: 97, baseGarrison: 215 },
  { id: 98, name: 'Последнее кольцо', description: 'Три босса 98–100 уровня сдерживают подступы к трону Императора.', difficulty: 'expert', timeLimit2Stars: 125, layout: 'ring', baseLevel: 98, baseGarrison: 220 },
  { id: 99, name: 'Врата 100-го трона', description: 'Предфинальный штурм. Прокачайте свои башни до 100 MAX!', difficulty: 'expert', timeLimit2Stars: 125, layout: 'siege', baseLevel: 99, baseGarrison: 225 },
  { id: 100, name: 'ФИНАЛ: Квантовый Император', description: 'УРОВЕНЬ 100! Абсолютный финал Tower Conquest против Лазерных обелисков 100 MAX!', difficulty: 'expert', isBoss: true, timeLimit2Stars: 140, layout: 'boss', baseLevel: 97, baseGarrison: 235 },
];

export const EPOCH3_LEVELS: CampaignLevelConfig[] = EPOCH3_BLUEPRINTS.map(bp => ({
  id: bp.id,
  name: bp.name,
  biome: bp.id <= 80 ? 'orbital' : 'void',
  epoch: 3,
  maxTowerLevel: bp.id <= 80 ? 80 : 100,
  difficulty: bp.difficulty,
  timeLimit2Stars: bp.timeLimit2Stars,
  isBoss: bp.isBoss,
  description: bp.description,
  towers: buildEpoch3Towers(bp),
}));
