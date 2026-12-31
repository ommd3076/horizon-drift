import type { HudSnapshot } from "../game/types";

export function renderMinimapSvg(snapshot: HudSnapshot): string {
  const pathPoints = snapshot.minimapPoints
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");

  const dots = snapshot.minimapRacers
    .map((r) => {
      const fill = r.isPlayer ? "#F59E0B" : "#94A3B8";
      const radius = r.isPlayer ? 4.2 : 2.8;
      return `<circle cx="${r.x.toFixed(1)}" cy="${r.y.toFixed(1)}" r="${radius}" fill="${fill}" />`;
    })
    .join("");

  return `<svg viewBox="0 0 100 100" width="100%" height="100%" role="img" aria-label="Track minimap">
    <polygon points="${pathPoints}" fill="none" stroke="rgba(233,238,245,0.28)" stroke-width="4" stroke-linejoin="round" />
    ${dots}
  </svg>`;
}
