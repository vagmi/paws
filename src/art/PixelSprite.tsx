import type { CSSProperties } from "react";
import type { Sprite } from "./sprites";

type Props = {
  sprite: Sprite;
  size?: string; // any CSS length
  flip?: boolean;
  className?: string;
  style?: CSSProperties;
  title?: string;
};

export function PixelSprite({ sprite, size = "8rem", flip, className, style, title }: Props) {
  const h = sprite.rows.length;
  const w = Math.max(...sprite.rows.map((r) => r.length));
  const rects = [];
  for (let y = 0; y < h; y++) {
    const row = sprite.rows[y];
    for (let x = 0; x < row.length; x++) {
      const fill = sprite.palette[row[x]];
      if (fill) rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={fill} />);
    }
  }
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      width={size}
      height={size}
      shapeRendering="crispEdges"
      className={className}
      style={{ transform: flip ? "scaleX(-1)" : undefined, ...style }}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {rects}
    </svg>
  );
}
