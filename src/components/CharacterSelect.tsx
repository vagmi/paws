import { useEffect, useState } from "react";
import { HERO_GIFS, NEBULA } from "../game/assets";
import { sfx } from "../game/AudioManager";
import type { HeroId } from "../game/EventBus";
import { HEROES } from "../game/heroes";
import { PixelHeart } from "./PixelHeart";
import { useIsTouch } from "../useIsTouch";

const ORDER: HeroId[] = ["leica", "felicette"];

export function CharacterSelect({ onPick }: { onPick: (h: HeroId) => void }) {
  const [sel, setSel] = useState(0);
  const isTouch = useIsTouch();

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.repeat) return;
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "1") { setSel(0); sfx.click(); }
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "2") { setSel(1); sfx.click(); }
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        onPick(ORDER[sel]);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sel, onPick]);

  return (
    <div className="screen select-screen" style={{ backgroundImage: `url(${NEBULA["nebula-1"]})` }}>
      <h2 className="pixel-title select-title">CHOOSE YOUR HERO</h2>
      <div className="select-row">
        {ORDER.map((id, n) => {
          const h = HEROES[id];
          return (
            <button
              key={id}
              className={`hero-card ${sel === n ? "selected" : ""}`}
              style={{ ["--hero" as string]: h.color }}
              onMouseEnter={() => setSel(n)}
              onClick={() => onPick(id)}
            >
              <img className="pixel-img" src={sel === n ? HERO_GIFS[id].move : HERO_GIFS[id].idle} alt="" />
              <span className="hero-name">{h.name}</span>
              <span className="hero-tag">{h.tagline}</span>
              <span className="hero-hearts">
                {Array.from({ length: h.hearts }, (_, i) => <PixelHeart key={i} full size="22px" />)}
              </span>
              <span className="hero-attack">⚡ {h.attack}</span>
              <span className="hero-info">{h.attackInfo}</span>
            </button>
          );
        })}
      </div>
      {isTouch ? (
        <div className="controls-guide">Tap a hero to start! On screen: slide ◀ ▶ to move, JUMP and attack buttons.</div>
      ) : (
      <div className="controls-guide">
        <span><kbd>←</kbd><kbd>→</kbd> / <kbd>A</kbd><kbd>D</kbd> move</span>
        <span><kbd>↑</kbd> / <kbd>W</kbd> / <kbd>SPACE</kbd> jump</span>
        <span><kbd>J</kbd> / <kbd>Z</kbd> / click — attack</span>
        <span><kbd>1</kbd>–<kbd>4</kbd> answer math</span>
      </div>
      )}
    </div>
  );
}
