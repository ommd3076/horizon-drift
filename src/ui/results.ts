import { formatOrdinal, formatRaceTime } from "../game/format";
import { loadLeaderboard } from "../game/leaderboard";
import type { HudSnapshot } from "../game/types";

export function renderResultsHtml(snapshot: HudSnapshot): string {
  const rows = snapshot.standings
    .map(
      (s) => `
      <tr style="${s.isPlayer ? "background: rgba(245,158,11,0.12);" : ""}">
        <td class="mono tabular">${formatOrdinal(s.position)}</td>
        <td><strong>${s.name}</strong></td>
        <td class="mono tabular">${s.finished ? formatRaceTime(s.finishTimeMs) : "Racing"}</td>
        <td class="mono tabular">${formatRaceTime(s.bestLapMs)}</td>
      </tr>
    `
    )
    .join("");

  const topRuns = loadLeaderboard(snapshot.track.id).slice(0, 5);
  const topRows = topRuns
    .map(
      (run, idx) => `
      <tr>
        <td class="mono tabular">#${idx + 1}</td>
        <td class="mono tabular">${formatRaceTime(run.totalTimeMs)}</td>
        <td class="mono tabular">${formatRaceTime(run.bestLapMs)}</td>
        <td class="mono tabular">${run.cellsCollected}</td>
      </tr>
    `
    )
    .join("");

  return `
    <div class="overlay-screen" role="dialog" aria-modal="true" aria-label="Race results">
      <div class="menu-card">
        <div>
          <div class="menu-eyebrow">${snapshot.track.name} · Race Complete</div>
          <h2 style="font-size: 1.9rem;">Finished ${formatOrdinal(snapshot.position)}</h2>
          <p class="menu-sub">Ghost trajectory saved locally for your next attempt.</p>
        </div>

        <table class="results-table">
          <thead>
            <tr><th>Rank</th><th>Pilot</th><th>Total</th><th>Best Lap</th></tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>

        ${
          topRuns.length > 0
            ? `<div>
                <h3 style="font-size: 0.9rem; margin-bottom: 6px; color: var(--hd-ink-secondary);">Local Circuit Leaderboard</h3>
                <table class="results-table">
                  <thead><tr><th>#</th><th>Total Time</th><th>Best Lap</th><th>Cells</th></tr></thead>
                  <tbody>${topRows}</tbody>
                </table>
              </div>`
            : ""
        }

        <div class="menu-row" style="justify-content: flex-end;">
          <button type="button" class="btn-ghost" data-action="menu">Select Circuit</button>
          <button type="button" class="btn-launch" data-action="restart">Race Again</button>
        </div>
      </div>
    </div>
  `;
}
