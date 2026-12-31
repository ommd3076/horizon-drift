# Horizon Drift Architecture

Horizon Drift separates deterministic racing simulation from Three.js WebGL rendering so physics, AI rivals, track invariants, ghost interpolation, and medal grading can all be unit-tested headlessly in Node via Vitest.

## Layer Separation

- `src/game/` — pure TypeScript domain engine: `physics.ts`, `ai.ts`, `ghost.ts`, `medals.ts`, `replayCodec.ts`, `settings.ts`, `leaderboard.ts`, and closed-spline circuit definitions under `tracks/`.
- `src/render/` — Three.js scene graph: `OrbitalSpline`, starfield, ringed orbital planet with custom GLSL Fresnel atmosphere shader, ribbon track deck with instanced cross-ribs, procedural interceptor rig, boost/hazard props, camera rig, and recursive GPU disposal.
- `src/audio/` — browser-native Web Audio API procedural engine hum and SFX synthesizer.
- `src/ui/` — lightweight DOM HUD, SVG minimap, launch menu, pause dialog, and results/leaderboard overlays with throttled modal updates.
- `server/` — optional Python FastAPI + SQLite WAL leaderboard and ghost-replay API with physical lap-time floor checks.
