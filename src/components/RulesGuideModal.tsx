import React from 'react';
import { X, BookOpen, Shield, Crosshair, ArrowRight, Sparkles } from 'lucide-react';
import { soundManager } from '../game/audio';

interface RulesGuideModalProps {
  onClose: () => void;
}

export const RulesGuideModal: React.FC<RulesGuideModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-sm rounded-3xl bg-slate-900 border border-slate-700/80 p-5 shadow-2xl text-slate-100 flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-400" />
            <h3 className="text-sm font-bold text-white">Правила и тактика</h3>
          </div>
          <button
            onClick={() => {
              soundManager.playClick();
              onClose();
            }}
            className="p-1 rounded-lg text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto my-3 pr-1 space-y-3.5 text-xs">
          {/* 1. Управление */}
          <div className="p-3 rounded-2xl bg-slate-800/60 border border-slate-700/50">
            <div className="font-bold text-blue-400 flex items-center gap-1.5 mb-1">
              <ArrowRight className="w-3.5 h-3.5" />
              <span>Управление пальцем / мышью</span>
            </div>
            <p className="text-slate-300 leading-relaxed text-[11px]">
              Протяните палец от своей башни к любой другой, чтобы отправить отряд солдат.
              Протяните через <strong>несколько своих башен</strong> сразу — все выбранные башни объединят удар!
            </p>
          </div>

          {/* 2. Производство и прокачка */}
          <div className="p-3 rounded-2xl bg-slate-800/60 border border-slate-700/50">
            <div className="font-bold text-emerald-400 flex items-center gap-1.5 mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Рост уровня и элитные войска</span>
            </div>
            <p className="text-slate-300 leading-relaxed text-[11px]">
              Башни производят солдат сами (0.5 + 0.15 × уровень в сек) и автоматически повышают уровень при заполнении вместимости.
              Предел уровня: до 30 в Эпохе I, до 60 в Эпохе II (броня <strong>2 HP</strong> с 35+ ур.) и до <strong>100</strong> в Эпохе III (тяжёлый авангард <strong>3 HP</strong> из кузниц и башен 75+ ур.).
            </p>
          </div>

          {/* 3. Оборонительные ярусы */}
          <div className="p-3 rounded-2xl bg-slate-800/60 border border-slate-700/50">
            <div className="font-bold text-amber-400 flex items-center gap-1.5 mb-2">
              <Crosshair className="w-3.5 h-3.5" />
              <span>Ярусы башен и вооружение</span>
            </div>
            <div className="space-y-1.5 text-[11px] text-slate-300">
              <div className="flex items-start gap-2">
                <span className="font-bold text-amber-300 flex-shrink-0">1–9 ур:</span>
                <span>Деревянная хижина. Без обстрела.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold text-sky-400 flex-shrink-0">10–19 ур:</span>
                <span>Каменная башня. Стреляет СТРЕЛАМИ (1 враг/сек).</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold text-indigo-400 flex-shrink-0">20–29 ур:</span>
                <span>Крепость с баллистами. Стреляет КОПЬЯМИ (до 2 врагов).</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold text-rose-400 flex-shrink-0">30–34 ур:</span>
                <span>Цитадель с катапультой. Мечет ВАЛУНЫ по площади (до 5 врагов).</span>
              </div>
              <div className="border-t border-slate-700/70 my-1 pt-1 text-[10px] font-semibold text-cyan-400">
                Эпоха II · Сталь и Молнии
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold text-orange-400 flex-shrink-0">35–44 ур:</span>
                <span>Пулемётный ДОТ. Быстрая стрельба очередями каждые 0.35 сек.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold text-amber-400 flex-shrink-0">45–52 ур:</span>
                <span>Пушечный бастион. Разрывные ядра по площади + ставит <strong>МИНЫ</strong>.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold text-cyan-300 flex-shrink-0">53–60 ур:</span>
                <span>Башня Тесла. Бьёт <strong>ЦЕПНОЙ МОЛНИЕЙ</strong> до 4 врагов и ставит мины.</span>
              </div>
              <div className="border-t border-slate-700/70 my-1 pt-1 text-[10px] font-semibold text-rose-400">
                Эпоха III · Лазеры и Орбита
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold text-orange-300 flex-shrink-0">61–79 ур:</span>
                <span>Ракетная батарея. Самонаводящиеся <strong>РАКЕТЫ</strong> по площади + мины.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold text-rose-400 flex-shrink-0">80–100 ур:</span>
                <span>Лазерный обелиск. Прожигает <strong>ЛАЗЕРОМ</strong> до 6 целей через броню + мины.</span>
              </div>
            </div>
          </div>

          {/* 4. Особые типы башен */}
          <div className="p-3 rounded-2xl bg-slate-800/60 border border-slate-700/50">
            <div className="font-bold text-purple-400 flex items-center gap-1.5 mb-1.5">
              <Shield className="w-3.5 h-3.5" />
              <span>Особые башни на карте</span>
            </div>
            <div className="space-y-1 text-[11px] text-slate-300">
              <div>⚒️ <strong>Кузница:</strong> производит подкрепления на 80% быстрее.</div>
              <div>🛡️ <strong>Бастион-стена:</strong> огромная вместимость, оплот обороны.</div>
              <div>💎 <strong>Сокровищница:</strong> нейтральная база высокого уровня.</div>
            </div>
          </div>
        </div>

        <button
          onClick={() => {
            soundManager.playClick();
            onClose();
          }}
          className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition active:scale-95"
        >
          Всё понятно
        </button>
      </div>
    </div>
  );
};
