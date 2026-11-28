// Generates the 16px platform tiles with pixart (generate-sprite skill, tiles section).
// Usage: node scripts/gen-tiles.mjs
import { makeNanoBananaProvider } from "pixart-editor/ai/node";
import { pixelize } from "pixart-editor/ai";
import { blankDoc, writePixartJson, saveLayerPNG } from "pixart-editor/io/project";
import { mkdirSync } from "node:fs";

const TILES = [
  {
    dir: "assets/tile-station",
    seed: 11,
    prompt:
      "pixel art square platform block tile, flat front view, no perspective, dark steel blue sci-fi metal panel with a bold black outline, bright rivets in each corner, a thick diagonal yellow and black hazard stripe band across the top quarter, high contrast, fills the entire frame edge to edge, 16-bit platformer style",
  },
  {
    dir: "assets/tile-mothership",
    seed: 11,
    prompt:
      "pixel art square platform block tile, flat front view, no perspective, dark purple alien organic spaceship hull plate with a bold black outline, four big glowing neon green rivets, bright magenta glowing strip along the top edge, high contrast, fills the entire frame edge to edge, 16-bit platformer style",
  },
];

function rgbaFrom(px) {
  const rgba = new Uint8ClampedArray(px.width * px.height * 4);
  for (let i = 0; i < px.indices.length; i++) {
    const [r, g, b, a = 255] = px.palette[px.indices[i]];
    rgba.set([r, g, b, a], i * 4);
  }
  return rgba;
}

const provider = makeNanoBananaProvider({ model: "nano-banana" });
const trySeeds = process.env.TILE_SEEDS?.split(",").map(Number);
const jobs = trySeeds ? TILES.flatMap((t) => trySeeds.map((seed) => ({ ...t, seed, dir: `${t.dir}-s${seed}` }))) : TILES;
await Promise.all(
  jobs.map(async (t) => {
    const img = await provider.generate({ prompt: t.prompt, width: 256, height: 256, seed: t.seed });
    const out = pixelize(img.rgba, img.width, img.height, { outW: 16, outH: 16, mode: "faithful", palette: [] });
    mkdirSync(t.dir, { recursive: true });
    const doc = blankDoc(16, 16);
    const file = saveLayerPNG(t.dir, "body", out.width, out.height, rgbaFrom(out));
    doc.palette = out.palette;
    doc.layers.push({ name: "body", file });
    writePixartJson(t.dir, doc);
    console.log(t.dir, file, `${out.width}x${out.height}`, `palette=${out.palette.length}`, `seed=${t.seed}`);
  }),
);
