import type { HeroId } from "./EventBus";

export type HeroStats = {
  id: HeroId;
  name: string;
  tagline: string;
  hearts: number;
  speed: number;
  jump: number;
  airJumps: number;
  attack: string;
  attackInfo: string;
  color: string;
};

export const HEROES: Record<HeroId, HeroStats> = {
  leica: {
    id: "leica",
    name: "Leica",
    tagline: "The brave pug",
    hearts: 4,
    speed: 115,
    jump: 350,
    airJumps: 0,
    attack: "Static Bark",
    attackInfo: "Short-range electric shockwave. Hits hard and goes through enemies!",
    color: "#5ad1ff",
  },
  felicette: {
    id: "felicette",
    name: "Félicette",
    tagline: "The speedy cat",
    hearts: 3,
    speed: 145,
    jump: 330,
    airJumps: 1,
    attack: "Nano-Zap",
    attackInfo: "Fast, long-range laser bolt. Plus a DOUBLE JUMP!",
    color: "#b36bff",
  },
};
