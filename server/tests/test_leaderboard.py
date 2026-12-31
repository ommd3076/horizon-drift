"""Pytest coverage for Horizon Drift leaderboard API and plausibility checks."""

from __future__ import annotations

from pathlib import Path

from fastapi.testclient import TestClient

from app.main import create_app


def test_submit_fetch_leaderboard_and_ghost(tmp_path: Path):
    client = TestClient(create_app(tmp_path / "lb.db"))
    assert client.get("/api/health").status_code == 200

    res = client.post(
        "/api/runs",
        json={
            "track_id": "helios-ring",
            "pilot_name": "Nova",
            "total_time_ms": 40500,
            "best_lap_ms": 13100,
            "cells_collected": 3,
            "ghost": [{"timeMs": 0, "t": 0.0, "lateral": -2.0, "bank": 0.0}],
        },
    )
    assert res.status_code == 201
    run_id = res.json()["id"]

    board = client.get("/api/leaderboard/helios-ring")
    assert board.status_code == 200
    assert board.json()[0]["pilot_name"] == "Nova"

    ghost = client.get(f"/api/runs/{run_id}/ghost")
    assert ghost.status_code == 200
    assert len(ghost.json()["ghost"]) == 1


def test_rejects_impossible_lap_time(tmp_path: Path):
    client = TestClient(create_app(tmp_path / "lb.db"))
    res = client.post(
        "/api/runs",
        json={
            "track_id": "meridian-canyon",
            "pilot_name": "Glitch",
            "total_time_ms": 12000,
            "best_lap_ms": 4000,
            "cells_collected": 0,
        },
    )
    assert res.status_code == 422


def test_rejects_inconsistent_3lap_total(tmp_path: Path):
    client = TestClient(create_app(tmp_path / "lb.db"))
    res = client.post(
        "/api/runs",
        json={
            "track_id": "helios-ring",
            "pilot_name": "Speedhack",
            "total_time_ms": 25000,
            "best_lap_ms": 12000,
            "cells_collected": 0,
        },
    )
    assert res.status_code == 422
    assert "three times" in res.json()["detail"]
