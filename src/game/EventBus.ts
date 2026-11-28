import Phaser from "phaser";

// Shared React <-> Phaser event channel.
//   Phaser -> React: "hud", "open-math", "level-complete", "game-over", "boss", "toast"
//   React -> Phaser: "wormhole-solved", "math-cancel"
export const EventBus = new Phaser.Events.EventEmitter();

export type HeroId = "leica" | "felicette";
export type PowerKind = "overcharge" | "shield" | "jetpack" | "heart";

export type HudState = {
  hearts: number;
  maxHearts: number;
  score: number;
  fixed: number;
  wormholes: number;
  shield: boolean;
  power: { kind: "overcharge" | "jetpack"; left: number; total: number } | null;
  exitOpen: boolean;
};

export type BossState = { hp: number; max: number } | null;
