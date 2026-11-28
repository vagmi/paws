import { Link } from "react-router";
import { PixelSprite } from "../art/PixelSprite";
import { felicette, leica } from "../art/sprites";

export function Home() {
  return (
    <main className="home space-bg">
      <div className="home-heroes">
        <PixelSprite sprite={leica} size="6rem" className="bob" title="Leica the pug" />
        <PixelSprite sprite={felicette} size="6rem" className="bob bob-late" title="Félicette the cat" />
      </div>
      <h1 className="pixel-title">PAWS N PORTALS</h1>
      <p className="home-sub">The game is warping in soon…</p>
      <Link className="pixel-btn" to="/slides/1">
        ▶ View the slides
      </Link>
    </main>
  );
}
