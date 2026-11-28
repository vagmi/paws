import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { HERO_GIFS, NEBULA } from "../game/assets";
import { sfx } from "../game/AudioManager";
import { useIsTouch } from "../useIsTouch";

// Two equally important choices: play the game, or present the slides.
export function TitleScreen({ onStart }: { onStart: () => void }) {
  const isTouch = useIsTouch();
  const navigate = useNavigate();
  const [sel, setSel] = useState<0 | 1>(0);

  const play = () => {
    sfx.unlock();
    onStart();
  };
  const slides = () => navigate("/slides/1");

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.repeat) return;
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") setSel(0);
      else if (e.key === "ArrowRight" || e.key === "ArrowDown") setSel(1);
      else if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        if (sel === 0) play();
        else slides();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="screen title-screen" style={{ backgroundImage: `url(${NEBULA["nebula-1"]})` }}>
      <div className="title-heroes-row">
        <img className="pixel-img hero-gif" src={HERO_GIFS.leica.move} alt="Leica the pug" />
        <img className="pixel-img hero-gif flip" src={HERO_GIFS.felicette.move} alt="Félicette the cat" />
      </div>
      <h1 className="pixel-title game-title">PAWS N PORTALS</h1>
      <p className="title-tag">A space adventure by Shreyasee</p>
      <div className="title-choices">
        <button
          className={`title-choice play ${sel === 0 ? "selected" : ""}`}
          onMouseEnter={() => setSel(0)}
          onFocus={() => setSel(0)}
          onClick={play}
        >
          <span className="choice-icon">▶</span>
          <span className="choice-label">PLAY GAME</span>
          <span className="choice-sub">Zap squids, fix wormholes</span>
        </button>
        <button
          className={`title-choice slides ${sel === 1 ? "selected" : ""}`}
          onMouseEnter={() => setSel(1)}
          onFocus={() => setSel(1)}
          onClick={slides}
        >
          <span className="choice-icon">★</span>
          <span className="choice-label">SLIDES</span>
          <span className="choice-sub">The Imagineer pitch</span>
        </button>
      </div>
      {!isTouch && <p className="start-hint">← → choose · SPACE to go</p>}
    </div>
  );
}
