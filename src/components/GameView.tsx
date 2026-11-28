import { useEffect, useRef, useState } from "react";
import { createGame } from "../game/createGame";
import { EventBus, type HeroId } from "../game/EventBus";
import { sfx } from "../game/AudioManager";
import { LEVELS } from "../game/levels/levelData";
import { HUD } from "./HUD";
import { MathModal } from "./MathModal";
import { TouchControls } from "./TouchControls";
import { useIsTouch } from "../useIsTouch";
import { HEROES } from "../game/heroes";

type Props = {
  level: number;
  hero: HeroId;
  score: number;
  onComplete: (score: number) => void;
  onQuit: () => void;
};

export function GameView({ level, hero, score, onComplete, onQuit }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const [attempt, setAttempt] = useState(0);
  const [over, setOver] = useState<number | null>(null);
  const isTouch = useIsTouch();

  useEffect(() => {
    if (!host.current) return;
    const game = createGame(host.current, { level, hero, score });
    sfx.startMusic(LEVELS[level].music);
    const onDone = ({ score }: { score: number }) => onComplete(score);
    const onOver = ({ score }: { score: number }) => setOver(score);
    EventBus.on("level-complete", onDone);
    EventBus.on("game-over", onOver);
    return () => {
      EventBus.off("level-complete", onDone);
      EventBus.off("game-over", onOver);
      sfx.stopMusic();
      game.destroy(true);
    };
  }, [level, hero, score, attempt, onComplete]);

  useEffect(() => {
    if (over === null) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        setOver(null);
        setAttempt((a) => a + 1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [over]);

  return (
    <div className={`screen game-screen ${isTouch ? "is-touch" : ""}`}>
      <div className="game-host" ref={host} />
      {isTouch && <div className="rotate-hint">📱↻ Turn your phone sideways for a bigger view</div>}
      <HUD key={`hud-${attempt}`} />
      {isTouch && over === null && <TouchControls attackLabel={HEROES[hero].id === "leica" ? "BARK" : "ZAP"} />}
      <MathModal level={level} />
      {over !== null && (
        <div className="overlay">
          <div className="overlay-card">
            <h2 className="pixel-title">GAME OVER</h2>
            <p>The squids got you this time… but heroes never give up!</p>
            <p className="overlay-score">Score: {over}</p>
            <div className="overlay-actions">
              <button className="pixel-btn" onClick={() => { setOver(null); setAttempt((a) => a + 1); }}>
                ↻ Try again
              </button>
              <button className="pixel-btn ghost" onClick={onQuit}>
                Title screen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
