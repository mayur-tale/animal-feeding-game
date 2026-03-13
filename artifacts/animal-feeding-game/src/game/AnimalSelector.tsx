import { AnimalType, ANIMAL_CONFIGS } from './types';

interface Props {
  selected: AnimalType;
  onSelect: (type: AnimalType) => void;
}

const ANIMAL_TYPES: AnimalType[] = ['fish', 'sheep', 'puppy', 'kitten', 'chicklet', 'worm'];

export function AnimalSelector({ selected, onSelect }: Props) {
  return (
    <div
      className="fixed bottom-0 left-0 right-0 flex items-center justify-center gap-3 pb-6 pt-4 px-4"
      style={{
        background: 'linear-gradient(to top, rgba(0,0,0,0.35) 0%, transparent 100%)',
        pointerEvents: 'none',
      }}
    >
      {ANIMAL_TYPES.map(type => {
        const config = ANIMAL_CONFIGS[type];
        const isSelected = type === selected;
        return (
          <button
            key={type}
            onClick={() => onSelect(type)}
            style={{ pointerEvents: 'all' }}
            className={`
              flex flex-col items-center gap-1 rounded-2xl transition-all duration-200
              ${isSelected
                ? 'bg-white/25 ring-2 ring-white/70 scale-110 shadow-lg'
                : 'bg-white/10 hover:bg-white/20 scale-100'
              }
              px-3 py-2 backdrop-blur-sm cursor-pointer select-none
            `}
          >
            <div
              className="w-3 h-3 rounded-full mb-0.5 shadow-sm"
              style={{ backgroundColor: config.foodColor, boxShadow: `0 0 6px ${config.foodColor}` }}
            />
            <span className="text-2xl leading-none">{config.emoji}</span>
            <span className="text-[10px] font-medium text-white/90 tracking-wide">{config.label}</span>
          </button>
        );
      })}
    </div>
  );
}
