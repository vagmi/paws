import { useEffect, useState } from "react";
import { EventBus } from "../game/EventBus";
import { makeProblem, type Problem } from "../game/math";
import { sfx } from "../game/AudioManager";
import { useIsTouch } from "../useIsTouch";

export function MathModal({ level }: { level: number }) {
  const [open, setOpen] = useState(false);
  const [p, setP] = useState<Problem>(() => makeProblem(level));
  const [wrong, setWrong] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);
  const [shake, setShake] = useState(0);
  const isTouch = useIsTouch();

  useEffect(() => {
    const onOpen = () => {
      setP(makeProblem(level));
      setWrong([]);
      setSolved(false);
      setOpen(true);
    };
    EventBus.on("open-math", onOpen);
    return () => {
      EventBus.off("open-math", onOpen);
    };
  }, [level]);

  function pick(n: number) {
    if (solved || wrong.includes(n)) return;
    if (n === p.answer) {
      setSolved(true);
      window.setTimeout(() => {
        setOpen(false);
        EventBus.emit("wormhole-solved");
      }, 700);
    } else {
      sfx.wrong();
      setWrong((w) => [...w, n]);
      setShake((s) => s + 1);
    }
  }

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      const idx = ["1", "2", "3", "4"].indexOf(e.key);
      if (idx >= 0) pick(p.choices[idx]);
      if (e.key === "Escape") {
        setOpen(false);
        EventBus.emit("math-cancel");
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!open) return null;
  return (
    <div className="math-backdrop">
      <div className={`math-card ${solved ? "solved" : ""}`} key={shake} data-shake={shake > 0}>
        <div className="math-label">⚠ WORMHOLE REPAIR ⚠</div>
        <div className="math-q">{solved ? "FIXED!" : p.q}</div>
        <div className="math-choices">
          {p.choices.map((c, i) => (
            <button
              key={c}
              className={`math-choice ${wrong.includes(c) ? "wrong" : ""} ${solved && c === p.answer ? "right" : ""}`}
              onClick={() => pick(c)}
              disabled={wrong.includes(c)}
            >
              {!isTouch && <span className="math-key">{i + 1}</span>}
              {c}
            </button>
          ))}
        </div>
        <div className="math-status">
          {solved ? "+500 points · +1 heart" : wrong.length ? "Not quite — try again!" : "Pick the right answer to fix the wormhole"}
        </div>
        <button
          className="math-close"
          onClick={() => {
            setOpen(false);
            EventBus.emit("math-cancel");
          }}
        >
          {isTouch ? "Leave" : "Leave (Esc)"}
        </button>
      </div>
    </div>
  );
}
