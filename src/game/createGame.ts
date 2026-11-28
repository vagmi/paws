import Phaser from "phaser";
import { PlatformerScene, type LevelInit } from "./scenes/PlatformerScene";

export function createGame(parent: HTMLElement, init: LevelInit) {
  const game = new Phaser.Game({
    type: Phaser.WEBGL, // pixart glow filters need WebGL
    parent,
    width: 480,
    height: 272,
    pixelArt: true,
    roundPixels: true,
    backgroundColor: "#0b0820",
    physics: { default: "arcade", arcade: { gravity: { x: 0, y: 800 }, debug: false } },
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: [],
  });
  game.scene.add("level", PlatformerScene, true, init);
  if (import.meta.env.DEV) (window as unknown as { __pnpGame: Phaser.Game }).__pnpGame = game; // for automated play-tests
  return game;
}
