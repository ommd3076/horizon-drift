# Horizon Drift — 3D Orbital Space Race

Horizon Drift is a playable 3D WebGL orbital racing game built with **TypeScript**, **Three.js**, **Vite**, and **Vitest**, accompanied by an optional **FastAPI + SQLite** leaderboard and ghost-replay backend.

## Features

- **Three Handcrafted 3D Orbital Circuits**: Helios Ring (Cadet), Kepler Slalom (Veteran), and Meridian Canyon (Apex), built on closed centripetal `CatmullRomCurve3` ribbons with instanced structural ribs and luminous guard rails.
- **Custom GLSL Atmosphere & Starfield**: Multi-temperature 3D starfield and ringed orbital planet with a Fresnel rim-glow shader.
- **Orbital Racing Physics & AI Rivals**: Banking/drift steering, slipstream boost gates, energy cells, hazard pylons with shield impact cooldowns, and three rival AI pilots with hazard dodging and gentle rubber-banding.
- **Ghost Replays & Local Leaderboards**: Records player trajectories across laps, interpolates cleanly across the `1 → 0` lap seam, and renders your best-run ghost craft.
- **Procedural Web Audio**: Native Web Audio synthesizer for speed-linked thruster hum, countdown tones, boost whoosh, cell pickup, and impacts.
- **Three Camera Modes & Mobile Touch Support**: Switch between `chase`, `cockpit`, and `overview` rigs (`C`), with automatic touch buttons on viewports ≤ 780px.
- **Optional Leaderboard API (`server/`)**: FastAPI + SQLite WAL service with anti-cheat lap-time floor checks.

## Quick Start

```bash
npm install
npm test
npm run build
npm run dev
```

Open `http://localhost:5174` to launch Horizon Drift.

### Optional Leaderboard API

```bash
cd server
pip install -r requirements.txt pytest httpx
pytest -v
uvicorn app.main:app --reload --port 8010
```

Or run both services together with `docker compose up --build`.

## Testing

- Headless game engine tests: `npm test` (Vitest)
- Leaderboard API tests: `cd server && pytest -v`
- Production typecheck & bundle: `npm run build`
