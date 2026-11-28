import { useEffect } from "react";
import { Link } from "react-router";
import { HERO_GIFS, NEBULA } from "../game/assets";
import { sfx } from "../game/AudioManager";
import { useIsTouch } from "../useIsTouch";

export function TitleScreen({ onStart }: { onStart: () => void }) {
  const isTouch = useIsTouch();
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        sfx.unlock();
        onStart();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onStart]);

  return (
    <div
      className="screen title-screen"
      style={{ backgroundImage: `url(${NEBULA["nebula-1"]})` }}
      onClick={() => {
        sfx.unlock();
        onStart();
      }}
    >
      <div className="title-heroes-row">
        <img className="pixel-img hero-gif" src={HERO_GIFS.leica.move} alt="Leica the pug" />
        <img className="pixel-img hero-gif flip" src={HERO_GIFS.felicette.move} alt="Félicette the cat" />
      </div>
      <h1 className="pixel-title game-title">PAWS N PORTALS</h1>
      <p className="title-tag">A space adventure by Shreyasee</p>
      <p className="blink start-hint">{isTouch ? "▶ Tap to start" : "▶ Click or press SPACE to start"}</p>
      <Link className="slides-link" to="/slides/1" onClick={(e) => e.stopPropagation()}>
        Slides
      </Link>
    </div>
  );
}
