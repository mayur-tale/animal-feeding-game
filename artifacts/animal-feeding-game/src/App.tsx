import { useState } from 'react';
import { GameCanvas } from './game/GameCanvas';
import { AnimalSelector } from './game/AnimalSelector';
import { AnimalType } from './game/types';

export default function App() {
  const [animalType, setAnimalType] = useState<AnimalType>('fish');

  return (
    <div
      className="relative w-screen h-screen overflow-hidden"
      style={{
        background: 'radial-gradient(ellipse at 50% 40%, #1a2a4a 0%, #0d1b2e 60%, #060e1a 100%)',
      }}
    >
      <div className="absolute inset-0 pointer-events-none">
        {Array.from({ length: 40 }).map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-white"
            style={{
              width: Math.random() * 2 + 1 + 'px',
              height: Math.random() * 2 + 1 + 'px',
              left: Math.random() * 100 + '%',
              top: Math.random() * 60 + '%',
              opacity: Math.random() * 0.5 + 0.1,
            }}
          />
        ))}
      </div>

      <div className="absolute top-0 left-0 right-0 flex flex-col items-center pt-8 pointer-events-none">
        <h1 className="text-white/80 text-xl font-light tracking-[0.15em] uppercase">
          Peaceful Meadow
        </h1>
        <p className="text-white/40 text-xs mt-1 tracking-wide">
          Tap anywhere to feed your animals
        </p>
      </div>

      <GameCanvas animalType={animalType} />
      <AnimalSelector selected={animalType} onSelect={setAnimalType} />
    </div>
  );
}
