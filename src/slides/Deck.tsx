import { useCallback, useEffect, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import { slides } from "./slides";
import "./slides.css";

export function Deck() {
  const { slide } = useParams();
  const navigate = useNavigate();
  const [showNotes, setShowNotes] = useState(false);

  const total = slides.length;
  const n = Number(slide);
  const valid = Number.isInteger(n) && n >= 1 && n <= total;

  const go = useCallback(
    (to: number) => {
      const clamped = Math.min(total, Math.max(1, to));
      if (clamped !== n) navigate(`/slides/${clamped}`, { replace: true });
    },
    [n, total, navigate],
  );

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const onButton = (e.target as HTMLElement)?.closest?.("button, a, input");
      switch (e.key) {
        case "ArrowRight":
        case "ArrowDown":
        case "PageDown":
          e.preventDefault();
          go(n + 1);
          break;
        case " ":
          if (onButton) return;
          e.preventDefault();
          go(e.shiftKey ? n - 1 : n + 1);
          break;
        case "ArrowLeft":
        case "ArrowUp":
        case "PageUp":
        case "Backspace":
          e.preventDefault();
          go(n - 1);
          break;
        case "Home":
          go(1);
          break;
        case "End":
          go(total);
          break;
        case "n":
        case "N":
          setShowNotes((s) => !s);
          break;
        case "f":
        case "F":
          if (document.fullscreenElement) document.exitFullscreen();
          else document.documentElement.requestFullscreen?.();
          break;
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, n, total]);

  if (!valid) return <Navigate to="/slides/1" replace />;

  const current = slides[n - 1];
  const Body = current.Body;

  return (
    <div className="deck space-bg">
      <div className="stage">
        <section key={n} className={`slide ${current.className ?? ""}`} aria-label={`Slide ${n} of ${total}`}>
          <Body />
        </section>
        <div className="progress" aria-hidden>
          <div className="progress-fill" style={{ width: `${(n / total) * 100}%` }} />
        </div>
        <div className="slide-num">
          {n} / {total}
        </div>
      </div>

      <nav className="deck-nav">
        <button onClick={(e) => { e.currentTarget.blur(); go(n - 1); }} disabled={n === 1} aria-label="Previous slide">
          ◀
        </button>
        <button onClick={(e) => { e.currentTarget.blur(); setShowNotes((s) => !s); }} aria-pressed={showNotes}>
          Notes
        </button>
        <button onClick={(e) => { e.currentTarget.blur(); go(n + 1); }} disabled={n === total} aria-label="Next slide">
          ▶
        </button>
      </nav>

      {showNotes && (
        <aside className="notes">
          <strong>Say this:</strong> {current.notes}
          <span className="notes-hint">← → move · N notes · F fullscreen</span>
        </aside>
      )}
    </div>
  );
}
