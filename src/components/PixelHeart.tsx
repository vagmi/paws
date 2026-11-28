import { PixelSprite } from "../art/PixelSprite";
import type { Sprite } from "../art/sprites";

const heart = (fill: string, shine: string): Sprite => ({
  palette: { k: "#1a1420", r: fill, w: shine },
  rows: [".kk.kk.", "kwrkrrk", "krrrrrk", ".krrrk.", "..krk..", "...k..."],
});
const FULL = heart("#ff3355", "#ffb3c1");
const EMPTY = heart("#3a2f55", "#3a2f55");

export function PixelHeart({ full, size = "28px" }: { full: boolean; size?: string }) {
  return <PixelSprite sprite={full ? FULL : EMPTY} size={size} />;
}
