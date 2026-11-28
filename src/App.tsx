import { useCallback, useState } from "react";
import { CharacterSelect } from "./components/CharacterSelect";
import { Cutscene } from "./components/Cutscene";
import { GameView } from "./components/GameView";
import { TitleScreen } from "./components/TitleScreen";
import { NEBULA } from "./game/assets";
import type { HeroId } from "./game/EventBus";
import { INTRO, MIDPOINT, VICTORY } from "./game/story";
import "./game.css";

type Screen =
  | { kind: "title" }
  | { kind: "intro" }
  | { kind: "select" }
  | { kind: "level"; level: number }
  | { kind: "midpoint" }
  | { kind: "victory" };

export function App() {
  const [screen, setScreen] = useState<Screen>({ kind: "title" });
  const [hero, setHero] = useState<HeroId>("leica");
  const [score, setScore] = useState(0);

  const toTitle = useCallback(() => setScreen({ kind: "title" }), []);
  const onLevelDone = useCallback(
    (s: number) => {
      setScore(s);
      setScreen(screen.kind === "level" && screen.level === 0 ? { kind: "midpoint" } : { kind: "victory" });
    },
    [screen],
  );

  switch (screen.kind) {
    case "title":
      return <TitleScreen onStart={() => setScreen({ kind: "intro" })} />;
    case "intro":
      return <Cutscene panels={INTRO} nebula={NEBULA["nebula-1"]} onDone={() => setScreen({ kind: "select" })} />;
    case "select":
      return (
        <CharacterSelect
          onPick={(h) => {
            setHero(h);
            setScore(0);
            setScreen({ kind: "level", level: 0 });
          }}
        />
      );
    case "level":
      return (
        <GameView
          key={screen.level}
          level={screen.level}
          hero={hero}
          score={score}
          onComplete={onLevelDone}
          onQuit={toTitle}
        />
      );
    case "midpoint":
      return <Cutscene panels={MIDPOINT} nebula={NEBULA["nebula-2"]} onDone={() => setScreen({ kind: "level", level: 1 })} />;
    case "victory":
      return <Cutscene panels={VICTORY} nebula={NEBULA["nebula-1"]} onDone={toTitle} footer={`Final score: ${score}`} />;
  }
}
