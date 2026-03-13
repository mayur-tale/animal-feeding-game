import { useRef, useEffect, useCallback, useState } from 'react';
import { AnimalType, ANIMAL_CONFIGS, Vec2, Animal, FoodUnit } from './types';

const ANIMAL_COUNT = 12;
const ANIMAL_SPEED = 1.1;
const RETURN_SPEED = 0.6;
const EAT_DISTANCE = 20;
const WANDER_RADIUS = 40;
const WANDER_SPEED = 0.0012;

function dist(a: Vec2, b: Vec2) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function createAnimals(center: Vec2): Animal[] {
  return Array.from({ length: ANIMAL_COUNT }, (_, i) => ({
    id: `a${i}`,
    pos: { x: center.x + (Math.random() - 0.5) * 30, y: center.y + (Math.random() - 0.5) * 30 },
    targetFood: null,
    state: 'idle' as const,
    wobbleOffset: (i / ANIMAL_COUNT) * Math.PI * 2 + Math.random() * 0.5,
    wobbleSpeed: 0.5 + Math.random() * 0.9,
    scale: 0.78 + Math.random() * 0.44,
  }));
}

function getCenter(w: number, h: number) {
  return { x: w / 2, y: h / 2 - 50 };
}

interface Props {
  animalType: AnimalType;
}

export function GameCanvas({ animalType }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animalsRef = useRef<Animal[]>([]);
  const foodRef = useRef<FoodUnit[]>([]);
  const centerRef = useRef<Vec2>(getCenter(window.innerWidth, window.innerHeight));
  const rafRef = useRef<number>(0);
  const timeRef = useRef(0);
  const animalTypeRef = useRef(animalType);
  const [dimensions, setDimensions] = useState({ w: window.innerWidth, h: window.innerHeight });
  const initializedRef = useRef(false);

  animalTypeRef.current = animalType;

  const redistributeFood = useCallback(() => {
    const foods = foodRef.current.filter(f => !f.eaten);
    const animals = animalsRef.current;
    if (foods.length === 0) {
      animals.forEach(a => { a.targetFood = null; a.state = 'returning'; });
      return;
    }

    animals.forEach(a => { a.targetFood = null; a.state = 'idle'; });

    const perFood = Math.floor(animals.length / foods.length);
    const remainder = animals.length % foods.length;
    let ai = 0;

    foods.forEach((food, fi) => {
      food.assignedAnimals = [];
      const count = perFood + (fi === foods.length - 1 ? remainder : 0);
      for (let i = 0; i < count && ai < animals.length; i++, ai++) {
        const animal = animals[ai];
        animal.targetFood = food.id;
        animal.state = 'moving_to_food';
        food.assignedAnimals.push(animal.id);
      }
    });
  }, []);

  const spawnFood = useCallback((touches: Vec2[]) => {
    const newFoods: FoodUnit[] = touches.map(pos => ({
      id: `f${Date.now()}-${Math.random().toString(36).slice(2)}`,
      pos: { ...pos },
      assignedAnimals: [],
      eaten: false,
      opacity: 1,
    }));
    foodRef.current = [...foodRef.current.filter(f => !f.eaten), ...newFoods];
    redistributeFood();
  }, [redistributeFood]);

  useEffect(() => {
    const center = centerRef.current;
    animalsRef.current = createAnimals(center);
    foodRef.current = [];
  }, [animalType]);

  useEffect(() => {
    const updateSize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      setDimensions({ w, h });
      centerRef.current = getCenter(w, h);
    };
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = dimensions.w;
    canvas.height = dimensions.h;

    if (!initializedRef.current) {
      centerRef.current = getCenter(dimensions.w, dimensions.h);
      animalsRef.current = createAnimals(centerRef.current);
      initializedRef.current = true;
    } else {
      centerRef.current = getCenter(dimensions.w, dimensions.h);
    }
  }, [dimensions]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleTouchStart = (e: TouchEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const touches: Vec2[] = Array.from(e.changedTouches).map(t => ({
        x: t.clientX - rect.left,
        y: t.clientY - rect.top,
      }));
      spawnFood(touches);
    };

    const handleClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      spawnFood([{ x: e.clientX - rect.left, y: e.clientY - rect.top }]);
    };

    canvas.addEventListener('touchstart', handleTouchStart, { passive: false });
    canvas.addEventListener('click', handleClick);
    return () => {
      canvas.removeEventListener('touchstart', handleTouchStart);
      canvas.removeEventListener('click', handleClick);
    };
  }, [spawnFood]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const drawAnimal = (ctx: CanvasRenderingContext2D, animal: Animal, emoji: string, t: number) => {
      ctx.save();
      ctx.translate(animal.pos.x, animal.pos.y);

      const bob = Math.sin(t * animal.wobbleSpeed * 2.2 + animal.wobbleOffset) * 1.8;
      const tilt = Math.cos(t * animal.wobbleSpeed * 0.9 + animal.wobbleOffset) * 0.07;
      ctx.rotate(tilt);
      ctx.translate(0, bob);

      const isMoving = animal.state === 'moving_to_food';
      const s = animal.scale * (isMoving ? 1.08 : 1.0);
      ctx.scale(s, s);

      ctx.font = `22px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (isMoving) {
        ctx.shadowColor = 'rgba(255,255,255,0.3)';
        ctx.shadowBlur = 6;
      }

      ctx.fillText(emoji, 0, 0);
      ctx.restore();
    };

    const drawFood = (ctx: CanvasRenderingContext2D, food: FoodUnit, color: string, timestamp: number) => {
      if (food.opacity <= 0) return;
      ctx.save();
      ctx.globalAlpha = food.opacity;

      const pulse = food.eaten ? 1 : 1 + Math.sin(timestamp * 0.007) * 0.15;
      const r = 5.6 * pulse;

      const grad = ctx.createRadialGradient(food.pos.x, food.pos.y, 0, food.pos.x, food.pos.y, r * 2);
      grad.addColorStop(0, color + 'ff');
      grad.addColorStop(0.5, color + 'aa');
      grad.addColorStop(1, color + '00');

      ctx.beginPath();
      ctx.arc(food.pos.x, food.pos.y, r * 2, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(food.pos.x, food.pos.y, r, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 14;
      ctx.fill();

      ctx.restore();
    };

    let running = true;

    const tick = (timestamp: number) => {
      if (!running) return;

      const dt = Math.min(timestamp - timeRef.current, 32);
      timeRef.current = timestamp;

      const animals = animalsRef.current;
      const foods = foodRef.current;
      const center = centerRef.current;
      const config = ANIMAL_CONFIGS[animalTypeRef.current];
      const ctx = canvas.getContext('2d');
      if (!ctx) { rafRef.current = requestAnimationFrame(tick); return; }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const animal of animals) {
        if (animal.state === 'moving_to_food' && animal.targetFood) {
          const food = foods.find(f => f.id === animal.targetFood);
          if (!food || food.eaten) {
            animal.targetFood = null;
            animal.state = 'returning';
            continue;
          }
          const d = dist(animal.pos, food.pos);
          if (d < EAT_DISTANCE) {
            animal.state = 'returning';
            animal.targetFood = null;
            if (!food.eaten) {
              food.eaten = true;
              const remaining = foods.filter(f => !f.eaten);
              if (remaining.length > 0) redistributeFood();
            }
          } else {
            const speed = ANIMAL_SPEED * (dt / 16);
            animal.pos.x += ((food.pos.x - animal.pos.x) / d) * speed;
            animal.pos.y += ((food.pos.y - animal.pos.y) / d) * speed;
          }
        } else if (animal.state === 'returning') {
          const d = dist(animal.pos, center);
          if (d < 8) {
            animal.state = 'idle';
            animal.pos = {
              x: center.x + (Math.random() - 0.5) * 24,
              y: center.y + (Math.random() - 0.5) * 24,
            };
          } else {
            const speed = RETURN_SPEED * (dt / 16);
            animal.pos.x += ((center.x - animal.pos.x) / d) * speed;
            animal.pos.y += ((center.y - animal.pos.y) / d) * speed;
          }
        } else {
          const t = timestamp * WANDER_SPEED * animal.wobbleSpeed + animal.wobbleOffset;
          const tx = center.x + Math.cos(t * 1.4) * WANDER_RADIUS;
          const ty = center.y + Math.sin(t) * WANDER_RADIUS;
          animal.pos.x = lerp(animal.pos.x, tx, 0.022);
          animal.pos.y = lerp(animal.pos.y, ty, 0.022);
        }
      }

      for (const food of foods) {
        if (food.eaten) food.opacity -= 0.065;
        if (food.opacity > 0) drawFood(ctx, food, config.foodColor, timestamp);
      }
      foodRef.current = foods.filter(f => f.opacity > 0);

      for (const animal of animals) {
        drawAnimal(ctx, animal, config.emoji, timestamp * 0.001);
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      running = false;
      cancelAnimationFrame(rafRef.current);
    };
  }, [redistributeFood]);

  return (
    <canvas
      ref={canvasRef}
      width={dimensions.w}
      height={dimensions.h}
      className="absolute inset-0 cursor-crosshair touch-none"
      style={{ display: 'block' }}
    />
  );
}
