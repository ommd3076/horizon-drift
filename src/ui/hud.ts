import { formatOrdinal, formatRaceTime } from "../game/format";
import type { HudSnapshot } from "../game/types";
import { renderMinimapSvg } from "./minimap";

export function renderHudHtml(snapshot: HudSnapshot): string {
  const boostScale = Math.max(0, Math.min(1, snapshot.boostEnergy / 100)).toFixed(3);
  const shieldScale = Math.max(0, Math.min(1, snapshot.shield / 100)).toFixed(3);
  const shieldLow = snapshot.shield < 35 ? "low" : "";

  return `
    <div class="hud-layer">
      <div class="hud-top">
        <div class="hud-pill" aria-label="Race status">
          <div class="hud-metric">
            <span class="hud-label">Position</span>
            <span class="hud-val">${formatOrdinal(snapshot.position)} / ${snapshot.totalRacers}</span>
          </div>
          <div class="hud-metric">
            <span class="hud-label">Lap</span>
            <span class="hud-val">${snapshot.lap} / ${snapshot.totalLaps}</span>
          </div>
          <div class="hud-metric">
            <span class="hud-label">Time</span>
            <span class="hud-val">${formatRaceTime(snapshot.elapsedMs)}</span>
          </div>
          <div class="hud-metric">
            <span class="hud-label">Cells</span>
            <span class="hud-val">${snapshot.cellsCollected}</span>
          </div>
        </div>

        <div class="hud-actions">
          <button type="button" class="hud-btn" data-action="camera" aria-label="Cycle camera view">
            Cam: ${snapshot.cameraMode}
          </button>
          <button type="button" class="hud-btn" data-action="mute" aria-label="Toggle audio mute">
            ${snapshot.muted ? "Muted" : "Audio"}
          </button>
          <button type="button" class="hud-btn" data-action="pause" aria-label="Pause race">
            Pause
          </button>
        </div>
      </div>

      ${snapshot.phase === "countdown" ? `<div class="countdown-banner" aria-live="assertive">${snapshot.countdownValue}</div>` : ""}
      ${snapshot.eventLabel ? `<div class="event-toast" role="status">${snapshot.eventLabel}</div>` : ""}

      <div class="hud-bottom">
        <div class="speed-cluster" aria-label="Ship telemetry">
          <div>
            <span class="speed-number">${snapshot.speedKmh}</span>
            <span class="speed-unit">KM/H</span>
          </div>
          <div class="meter">
            <span class="hud-label">Boost ${snapshot.boostEnergy}%</span>
            <div class="meter-bar">
              <div class="meter-fill boost" style="transform: scaleX(${boostScale})"></div>
            </div>
          </div>
          <div class="meter">
            <span class="hud-label">Shield ${snapshot.shield}%</span>
            <div class="meter-bar">
              <div class="meter-fill shield ${shieldLow}" style="transform: scaleX(${shieldScale})"></div>
            </div>
          </div>
        </div>

        <div class="touch-controls" aria-label="Touch steering controls">
          <button type="button" class="hud-btn" data-touch="left" aria-label="Steer left">◀</button>
          <button type="button" class="hud-btn" data-touch="boost" aria-label="Activate boost">BOOST</button>
          <button type="button" class="hud-btn" data-touch="right" aria-label="Steer right">▶</button>
        </div>

        <div class="minimap-wrap">
          ${renderMinimapSvg(snapshot)}
        </div>
      </div>
    </div>
  `;
}
