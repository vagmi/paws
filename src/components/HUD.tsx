import { useEffect, useState } from "react";
import { EventBus, type BossState, type HudState } from "../game/EventBus";
import { sfx } from "../game/AudioManager";
import { PixelHeart } from "./PixelHeart";

const POWER_LABEL = { overcharge: "⚡ OVERCHARGE", jetpack: "🚀 JETPACK" };

export function HUD() {
  const [hud, setHud] = useState<HudState | null>(null);
  const [boss, setBoss] = useState<BossState>(null);
  const [toast, setToast] = useState<{ text: string; id: number } | null>(null);
  const [muted, setMuted] = useState(sfx.muted);

  useEffect(() => {
    const onHud = (h: HudState) => setHud(h);
    const onBoss = (b: BossState) => setBoss(b);
    const onToast = (text: string) => setToast({ text, id: Date.now() });
    EventBus.on("hud", onHud);
    EventBus.on("boss", onBoss);
    EventBus.on("toast", onToast);
    return () => {
      EventBus.off("hud", onHud);
      EventBus.off("boss", onBoss);
      EventBus.off("toast", onToast);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 1800);
    return () => window.clearTimeout(id);
  }, [toast]);

  if (!hud) return null;
  return (
    <div className="hud">
      <div className="hud-left">
        {Array.from({ length: hud.maxHearts }, (_, i) => (
          <PixelHeart key={i} full={i < hud.hearts} />
        ))}
        {hud.shield && <span className="hud-shield" title="Bubble Shield">🫧</span>}
      </div>
      <div className="hud-center">
        <span className={hud.fixed === hud.wormholes ? "done" : ""}>
          🌀 {hud.fixed}/{hud.wormholes} wormholes
        </span>
        {hud.exitOpen && <span className="exit-open">EXIT OPEN</span>}
      </div>
      <div className="hud-right">
        <span className="hud-score">{String(hud.score).padStart(6, "0")}</span>
        <button
          className="mute-btn"
          onClick={() => {
            sfx.setMuted(!muted);
            setMuted(!muted);
          }}
          aria-label={muted ? "Unmute" : "Mute"}
        >
          {muted ? "🔇" : "🔊"}
        </button>
      </div>

      {hud.power && (
        <div className="hud-power">
          <span>{POWER_LABEL[hud.power.kind]}</span>
          <div className="hud-power-bar">
            <div style={{ width: `${(hud.power.left / hud.power.total) * 100}%` }} />
          </div>
        </div>
      )}

      {boss && (
        <div className="boss-bar">
          <span>OVERLORD CEPHALOPOD</span>
          <div className="boss-track">
            <div style={{ width: `${(boss.hp / boss.max) * 100}%` }} />
          </div>
        </div>
      )}

      {toast && (
        <div className="toast" key={toast.id}>
          {toast.text}
        </div>
      )}
    </div>
  );
}
