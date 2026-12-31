import { formatRaceTime } from "../game/format";
import { loadLeaderboard } from "../game/leaderboard";
import { TRACKS } from "../game/tracks";
import type { TrackSpec } from "../game/types";

export function renderMenuHtml(selectedTrack: TrackSpec): string {
  const bestRuns = loadLeaderboard(selectedTrack.id);
  const trackCards = TRACKS.map(
    (track) => `
      <button
        type="button"
        class="track-card"
        data-track="${track.id}"
        aria-pressed="${track.id === selectedTrack.id}"
      >
        <strong>${track.name}</strong>
        <span>${track.difficulty} · ${track.laps} laps · Par ${formatRaceTime(track.parTimeMs)}</span>
      </button>
    `
  ).join("");

  const recordLine =
    bestRuns.length > 0
      ? `Track record: ${formatRaceTime(bestRuns[0].totalTimeMs)} (best lap ${formatRaceTime(bestRuns[0].bestLapMs)})`
      : "No recorded runs yet — set the inaugural pace.";

  return `
    <div class="overlay-screen" role="dialog" aria-label="Horizon Drift launch menu">
      <div class="menu-card">
        <div>
          <div class="menu-eyebrow">Orbital Grand Prix · WebGL Three.js</div>
          <h1 class="menu-title">Horizon Drift</h1>
          <p class="menu-sub">
            Carve high-speed orbital ribbons across three circuits, chain cyan slipstream boost gates,
            dodge debris pylons, and beat your own ghost telemetry.
          </p>
        </div>

        <div class="track-grid" role="group" aria-label="Select circuit">
          ${trackCards}
        </div>

        <div class="menu-row">
          <span class="mono tabular" style="font-size: 0.78rem; color: var(--hd-ink-secondary);">
            ${recordLine}
          </span>
          <button type="button" class="btn-launch" data-action="start">
            Launch Race
          </button>
        </div>

        <div class="controls-grid">
          <div><span class="kbd">A</span> / <span class="kbd">D</span> or <span class="kbd">◀</span> <span class="kbd">▶</span> Steer</div>
          <div><span class="kbd">W</span> / <span class="kbd">S</span> Throttle &amp; airbrake</div>
          <div><span class="kbd">Space</span> / <span class="kbd">Shift</span> Slipstream boost</div>
          <div><span class="kbd">C</span> Camera · <span class="kbd">M</span> Audio · <span class="kbd">P</span> Pause</div>
        </div>
      </div>
    </div>
  `;
}
