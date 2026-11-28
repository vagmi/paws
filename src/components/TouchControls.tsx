import { useEffect, useRef, useState, type PointerEvent } from "react";
import { resetTouchInput, touchInput } from "../game/touchInput";

// Left: a thumb pad (slide left/right). Right: JUMP and ATTACK buttons.
// Pointer capture keeps each finger tied to its control, so multi-touch works.
export function TouchControls({ attackLabel }: { attackLabel: string }) {
  const pad = useRef<HTMLDivElement>(null);
  const fingers = useRef(new Map<number, number>()); // pointerId -> x
  const [dir, setDir] = useState<-1 | 0 | 1>(0);

  useEffect(() => resetTouchInput, []);

  function updatePad() {
    const el = pad.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const mid = r.left + r.width / 2;
    let d: -1 | 0 | 1 = 0;
    for (const x of fingers.current.values()) d = x < mid - 6 ? -1 : x > mid + 6 ? 1 : d;
    touchInput.left = d === -1;
    touchInput.right = d === 1;
    setDir(d);
  }

  const padDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    fingers.current.set(e.pointerId, e.clientX);
    updatePad();
  };
  const padMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!fingers.current.has(e.pointerId)) return;
    fingers.current.set(e.pointerId, e.clientX);
    updatePad();
  };
  const padUp = (e: PointerEvent<HTMLDivElement>) => {
    fingers.current.delete(e.pointerId);
    updatePad();
  };

  const button = (held: "jumpHeld" | "shootHeld", pressed: "jumpPressed" | "shootPressed") => ({
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      touchInput[held] = true;
      touchInput[pressed] = true;
      navigator.vibrate?.(8);
    },
    onPointerUp: () => (touchInput[held] = false),
    onPointerCancel: () => (touchInput[held] = false),
  });

  return (
    <div className="touch-controls" onContextMenu={(e) => e.preventDefault()}>
      <div
        ref={pad}
        className="touch-pad"
        onPointerDown={padDown}
        onPointerMove={padMove}
        onPointerUp={padUp}
        onPointerCancel={padUp}
        aria-label="Move left or right"
      >
        <span className={dir === -1 ? "on" : ""}>◀</span>
        <span className={dir === 1 ? "on" : ""}>▶</span>
      </div>
      <div className="touch-buttons">
        <button className="touch-btn attack" {...button("shootHeld", "shootPressed")}>
          {attackLabel}
        </button>
        <button className="touch-btn jump" {...button("jumpHeld", "jumpPressed")}>
          JUMP
        </button>
      </div>
    </div>
  );
}
