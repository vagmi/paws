// Swap exact colours in a pixart sprite's layers, then run `npx pixart export <dir>`.
// Usage: node scripts/recolor-layers.mjs assets/leica "215,117,177=190,236,250" "116,70,100=96,168,206"
import { readPixartJson, writePixartJson, loadLayerPNG, saveLayerPNG } from "pixart-editor/io/project";

const [dir, ...pairs] = process.argv.slice(2);
const map = pairs.map((p) => p.split("=").map((s) => s.split(",").map(Number)));
const doc = readPixartJson(dir);
let changed = 0;
for (const layer of doc.layers) {
  const { width, height, rgba } = loadLayerPNG(dir, layer.file);
  for (let i = 0; i < rgba.length; i += 4) {
    if (rgba[i + 3] === 0) continue;
    for (const [[r, g, b], to] of map) {
      if (rgba[i] === r && rgba[i + 1] === g && rgba[i + 2] === b) {
        rgba.set(to, i);
        changed++;
      }
    }
  }
  saveLayerPNG(dir, layer.name, width, height, rgba);
}
doc.palette = doc.palette.map((c) => {
  const hit = map.find(([[r, g, b]]) => c[0] === r && c[1] === g && c[2] === b);
  return hit ? [...hit[1], c[3] ?? 255] : c;
});
writePixartJson(dir, doc);
console.log(`${dir}: recoloured ${changed} pixels`);
