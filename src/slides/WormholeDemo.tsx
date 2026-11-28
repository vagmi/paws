import { useState } from "react";

// A live mini version of the in-game "Wormhole Repair" puzzle.
const puzzles = [
  { q: "8 × 7 = ?", choices: [54, 56, 48, 63], answer: 56 },
  { q: "6 × ? = 42", choices: [6, 8, 7, 9], answer: 7 },
  { q: "47 + 38 = ?", choices: [75, 85, 95, 84], answer: 85 },
];

export function WormholeDemo() {
  const [i, setI] = useState(0);
  const [state, setState] = useState<"broken" | "wrong" | "fixed">("broken");
  const p = puzzles[i];

  function pick(c: number) {
    if (state === "fixed") return;
    setState(c === p.answer ? "fixed" : "wrong");
  }

  function next() {
    setI((i + 1) % puzzles.length);
    setState("broken");
  }

  return (
    <div className="wh-demo">
      <div className={`wormhole ${state === "fixed" ? "fixed" : ""}`}>
        <span>{state === "fixed" ? "FIXED!" : ""}</span>
      </div>
      <div className="wh-card">
        <div className="wh-label">WORMHOLE REPAIR</div>
        <div className="wh-q">{p.q}</div>
        <div className="wh-choices">
          {p.choices.map((c) => (
            <button
              key={c}
              className={`wh-choice ${state === "fixed" && c === p.answer ? "right" : ""}`}
              onClick={() => pick(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="wh-status">
          {state === "broken" && "Pick an answer!"}
          {state === "wrong" && "Bzzt! Try again!"}
          {state === "fixed" && (
            <button className="wh-next" onClick={next}>
              +500 pts · Next wormhole ▶
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
