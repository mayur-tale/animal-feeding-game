export type AnimalType = 'fish' | 'sheep' | 'puppy' | 'kitten' | 'chicklet' | 'worm';

export interface AnimalConfig {
  type: AnimalType;
  label: string;
  emoji: string;
  foodColor: string;
  foodLabel: string;
}

export const ANIMAL_CONFIGS: Record<AnimalType, AnimalConfig> = {
  fish: {
    type: 'fish',
    label: 'Fish',
    emoji: '🐟',
    foodColor: '#3B82F6',
    foodLabel: 'blue',
  },
  sheep: {
    type: 'sheep',
    label: 'Sheep',
    emoji: '🐑',
    foodColor: '#10B981',
    foodLabel: 'green',
  },
  puppy: {
    type: 'puppy',
    label: 'Puppies',
    emoji: '🐶',
    foodColor: '#F59E0B',
    foodLabel: 'amber',
  },
  kitten: {
    type: 'kitten',
    label: 'Kittens',
    emoji: '🐱',
    foodColor: '#EC4899',
    foodLabel: 'pink',
  },
  chicklet: {
    type: 'chicklet',
    label: 'Chicklets',
    emoji: '🐥',
    foodColor: '#EAB308',
    foodLabel: 'yellow',
  },
  worm: {
    type: 'worm',
    label: 'Worms',
    emoji: '🪱',
    foodColor: '#8B5CF6',
    foodLabel: 'purple',
  },
};

export const ANIMAL_COUNT = 12;

export interface Vec2 {
  x: number;
  y: number;
}

export type AnimalState = 'idle' | 'moving_to_food' | 'eating' | 'returning';

export interface Animal {
  id: string;
  pos: Vec2;
  targetFood: string | null;
  state: AnimalState;
  wobbleOffset: number;
  wobbleSpeed: number;
  scale: number;
}

export interface FoodUnit {
  id: string;
  pos: Vec2;
  assignedAnimals: string[];
  eaten: boolean;
  opacity: number;
}
