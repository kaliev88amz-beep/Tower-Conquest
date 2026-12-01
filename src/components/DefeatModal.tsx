import React from 'react';
import { Skull, RotateCcw, List, Lightbulb } from 'lucide-react';
import { soundManager } from '../game/audio';

interface DefeatModalProps {
  onRestart: () => void;
  onToMenu: () => void;
}

const TACTICAL_TIPS = [
  'Захватывайте нейтральные кузницы (⚒️) первыми — они увеличивают производство армии на 80%!',
  'Проводите пальцем через несколько своих башен, чтобы отправить объединенную армию на одну цель.',
  'Каждые 10 уровней башня открывает оборону: стрелы на 10 ур., баллисты на 20 ур. и катапульты на 30 ур. MAX.',
  'Используйте переключатель «100%» для решающего контрудара, когда вражеская башня ослаблена.',
  'Башни-стены (🛡️) имеют огромную вместимость — используйте их как неприступный оплот обороны.',
  'Подкрепляйте свои башни, когда к ним приближаются вражеские колонны.',
];

export const DefeatModal: React.FC<DefeatModalProps> = ({ onRestart, onToMenu }) => {
  const randomTip = TACTICAL_TIPS[Math.floor(Math.random() * TACTICAL_TIPS.length)];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-300">
      <div className="w-full max-w-sm rounded-3xl bg-slate-900 border border-slate-700/80 p-6 shadow-2xl text-slate-100 text-center relative overflow-hidden">
        <div className="w-14 h-14 rounded-2xl bg-rose-500/20 border border-rose-500/40 text-rose-400 flex items-center justify-center mx-auto mb-3 shadow-lg">
          <Skull className="w-7 h-7" />
        </div>

        <h2 className="text-xl font-black text-white tracking-wide">ПОРАЖЕНИЕ</h2>
        <p className="text-xs text-slate-400 mt-0.5">Ваши башни были захвачены соперниками</p>

        {/* Тактический совет */}
        <div className="my-5 p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/60 text-left text-xs">
          <div className="flex items-center gap-1.5 text-amber-400 font-bold mb-1">
            <Lightbulb className="w-3.5 h-3.5" />
            <span>Тактический совет:</span>
          </div>
          <p className="text-slate-300 leading-relaxed">{randomTip}</p>
        </div>

        {/* Кнопки */}
        <div className="space-y-2">
          <button
            onClick={() => {
              soundManager.playClick();
              onRestart();
            }}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:scale-95 text-white font-bold text-sm shadow-xl flex items-center justify-center gap-2 transition"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Попробовать снова</span>
          </button>

          <button
            onClick={() => {
              soundManager.playClick();
              onToMenu();
            }}
            className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 font-semibold text-xs border border-slate-700 flex items-center justify-center gap-1.5 transition"
          >
            <List className="w-3.5 h-3.5" />
            <span>Карта уровней</span>
          </button>
        </div>
      </div>
    </div>
  );
};
