import { useCallback, useEffect, useState } from "react";
import { sfx } from "../game/AudioManager";
import type { Panel } from "../game/story";
import { useIsTouch } from "../useIsTouch";

type Props = {
  panels: Panel[];
  nebula: string;
  onDone: () => void;
  footer?: string;
};

const CPS = 45; // typewriter characters per second

export function Cutscene({ panels, nebula, onDone, footer }: Props) {
  const isTouch = useIsTouch();
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(0);
  const panel = panels[i];
  const full = panel.text.length;
  const typing = shown < full;

  useEffect(() => {
    setShown(0);
  }, [i]);

  useEffect(() => {
    if (!typing) return;
    const id = window.setTimeout(() => setShown((n) => Math.min(full, n + 1)), 1000 / CPS);
    return () => window.clearTimeout(id);
  }, [shown, typing, full]);

  // First press finishes the sentence; the next press goes to the next panel.
  const advance = useCallback(() => {
    sfx.unlock();
    if (typing) {
      setShown(full);
      return;
    }
    sfx.click();
    if (i + 1 < panels.length) setI(i + 1);
    else onDone();
  }, [typing, full, i, panels.length, onDone]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.repeat) return;
      if (e.key === " " || e.key === "Enter" || e.key === "ArrowRight") {
        e.preventDefault();
        advance();
      } else if (e.key === "ArrowLeft" && i > 0) {
        setI(i - 1);
      } else if (e.key === "Escape") {
        onDone();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [advance, i, onDone]);

  return (
    <div className="screen cutscene" style={{ backgroundImage: `url(${nebula})` }} onClick={advance}>
      <button
        className="skip-btn"
        onClick={(e) => {
          e.stopPropagation();
          onDone();
        }}
      >
        Skip ⏭
      </button>

      <div className="cut-stage" key={i}>
        {panel.image ? (
          <img className="cut-art" src={panel.image} alt="" draggable={false} />
        ) : (
          <div className="cut-big">{panel.big}</div>
        )}
        <div className="cut-caption">
          <p>
            {panel.text.slice(0, shown)}
            <span className="cut-ghost">{panel.text.slice(shown)}</span>
          </p>
          {footer && i === panels.length - 1 && !typing && <p className="cut-footer">{footer}</p>}
        </div>
      </div>

      <div className="cut-bottom">
        <div className="cut-dots">
          {panels.map((_, n) => (
            <span key={n} className={n === i ? "on" : n < i ? "seen" : ""} />
          ))}
        </div>
        <div className={`cut-hint ${typing ? "dim" : ""}`}>
          {typing ? "…" : isTouch ? (i + 1 < panels.length ? "▶ Tap to continue" : "▶ Tap to finish") : i + 1 < panels.length ? "▶ Click or press SPACE" : "▶ Click or press SPACE to continue"}
        </div>
      </div>
    </div>
  );
}
