// Every image in the game comes from pixart-editor (see /assets and scripts/).
import type Phaser from "phaser";
import * as leica from "../../assets/leica/out/phaser.js";
import * as felicette from "../../assets/felicette/out/phaser.js";
import * as jarSquid from "../../assets/jar-squid/out/phaser.js";
import * as drone from "../../assets/drone/out/phaser.js";
import * as boss from "../../assets/boss/out/phaser.js";
import * as tentacle from "../../assets/tentacle/out/phaser.js";
import * as puOvercharge from "../../assets/pu-overcharge/out/phaser.js";
import * as puShield from "../../assets/pu-shield/out/phaser.js";
import * as puJetpack from "../../assets/pu-jetpack/out/phaser.js";
import * as puHeart from "../../assets/pu-heart/out/phaser.js";
import * as wormhole from "../../assets/wormhole/out/phaser.js";
import * as wormholeFixed from "../../assets/wormhole-fixed/out/phaser.js";
import * as exitGate from "../../assets/exit-gate/out/phaser.js";
import * as nebula1 from "../../assets/nebula-1/out/phaser.js";
import * as nebula2 from "../../assets/nebula-2/out/phaser.js";
import tileStation from "../../assets/tile-station/layers/body.png";
import tileMothership from "../../assets/tile-mothership/layers/body.png";

// Plain image URLs for the React screens (cut scenes, menus)
import cut1 from "../../assets/cut-1/out/sprite.png";
import cut2 from "../../assets/cut-2/out/sprite.png";
import cut3 from "../../assets/cut-3/out/sprite.png";
import cut4 from "../../assets/cut-4/out/sprite.png";
import cut5 from "../../assets/cut-5/out/sprite.png";
import cut6 from "../../assets/cut-6/out/sprite.png";
import cut7 from "../../assets/cut-7/out/sprite.png";
import nebula1Url from "../../assets/nebula-1/out/sprite.png";
import nebula2Url from "../../assets/nebula-2/out/sprite.png";
import leicaIdleGif from "../../assets/leica/out/idle.gif";
import leicaWalkGif from "../../assets/leica/out/walk.gif";
import felicetteIdleGif from "../../assets/felicette/out/idle.gif";
import felicetteGallopGif from "../../assets/felicette/out/gallop.gif";

export const HERO_ART = { leica, felicette };
export const ENEMY_ART = { jarSquid, drone, boss, tentacle };
export const POWER_ART = { overcharge: puOvercharge, shield: puShield, jetpack: puJetpack, heart: puHeart };
export { wormhole, wormholeFixed, exitGate };

export const CUT = { cut1, cut2, cut3, cut4, cut5, cut6, cut7 };
export const NEBULA = { "nebula-1": nebula1Url, "nebula-2": nebula2Url };
export const HERO_GIFS = {
  leica: { idle: leicaIdleGif, move: leicaWalkGif },
  felicette: { idle: felicetteIdleGif, move: felicetteGallopGif },
};

export function preloadAll(scene: Phaser.Scene) {
  for (const m of [
    leica, felicette, jarSquid, drone, boss, tentacle,
    puOvercharge, puShield, puJetpack, puHeart,
    wormhole, wormholeFixed, exitGate, nebula1, nebula2,
  ]) m.preload(scene);
  scene.load.image("tile-station", tileStation);
  scene.load.image("tile-mothership", tileMothership);
}
