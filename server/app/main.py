"""FastAPI leaderboard and ghost replay API for Horizon Drift."""

from __future__ import annotations

import json
import os
import uuid
from datetime import datetime, timezone
from pathlib import Path

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from app.schemas import RunSubmit, TrackId
from app.store import RunStore
from app.validation import validate_run_plausibility


def create_app(db_path: Path | None = None) -> FastAPI:
    path = db_path or Path(os.getenv("HORIZON_DRIFT_DB", "./data/leaderboard.db"))
    store = RunStore(path)

    app = FastAPI(title="Horizon Drift Leaderboard API", version="1.0.0")
    app.state.store = store
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_methods=["GET", "POST"],
        allow_headers=["Content-Type"],
    )

    @app.get("/api/health")
    def health() -> dict:
        return {"status": "ok", "service": "horizon-drift-leaderboard"}

    @app.get("/api/leaderboard/{track_id}")
    def get_leaderboard(
        track_id: TrackId,
        limit: int = Query(default=10, ge=1, le=50),
    ) -> list[dict]:
        with store.session() as conn:
            rows = conn.execute(
                """
                SELECT id, track_id, pilot_name, total_time_ms, best_lap_ms, cells_collected, recorded_at
                FROM runs WHERE track_id = ?
                ORDER BY total_time_ms ASC LIMIT ?
                """,
                (track_id, limit),
            ).fetchall()
        return [dict(r) for r in rows]

    @app.get("/api/runs/{run_id}/ghost")
    def get_ghost(run_id: str) -> dict:
        with store.session() as conn:
            row = conn.execute(
                "SELECT id, track_id, pilot_name, total_time_ms, ghost_json FROM runs WHERE id = ?",
                (run_id,),
            ).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Run not found.")
        return {
            "id": row["id"],
            "track_id": row["track_id"],
            "pilot_name": row["pilot_name"],
            "total_time_ms": row["total_time_ms"],
            "ghost": json.loads(row["ghost_json"]),
        }

    @app.post("/api/runs", status_code=201)
    def submit_run(payload: RunSubmit) -> dict:
        ok, reason = validate_run_plausibility(payload)
        if not ok:
            raise HTTPException(status_code=422, detail=reason)
        run_id = f"run_{uuid.uuid4().hex[:12]}"
        recorded_at = datetime.now(timezone.utc).replace(microsecond=0).isoformat()
        with store.session() as conn:
            conn.execute(
                """
                INSERT INTO runs (
                    id, track_id, pilot_name, total_time_ms, best_lap_ms,
                    cells_collected, ghost_json, recorded_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    run_id,
                    payload.track_id,
                    payload.pilot_name.strip(),
                    payload.total_time_ms,
                    payload.best_lap_ms,
                    payload.cells_collected,
                    json.dumps([pt.model_dump() for pt in payload.ghost]),
                    recorded_at,
                ),
            )
        return {
            "id": run_id,
            "track_id": payload.track_id,
            "pilot_name": payload.pilot_name.strip(),
            "total_time_ms": payload.total_time_ms,
            "best_lap_ms": payload.best_lap_ms,
            "cells_collected": payload.cells_collected,
            "recorded_at": recorded_at,
        }

    return app


app = create_app()
