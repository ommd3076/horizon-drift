"""SQLite persistence for Horizon Drift runs and compressed ghost payloads."""

from __future__ import annotations

import sqlite3
from contextlib import contextmanager
from pathlib import Path
from typing import Iterator

SCHEMA_SQL = """
CREATE TABLE IF NOT EXISTS runs (
    id TEXT PRIMARY KEY,
    track_id TEXT NOT NULL CHECK (track_id IN ('helios-ring', 'kepler-slalom', 'meridian-canyon')),
    pilot_name TEXT NOT NULL,
    total_time_ms INTEGER NOT NULL CHECK (total_time_ms BETWEEN 10000 AND 600000),
    best_lap_ms INTEGER NOT NULL CHECK (best_lap_ms BETWEEN 3000 AND 300000),
    cells_collected INTEGER NOT NULL DEFAULT 0 CHECK (cells_collected >= 0),
    ghost_json TEXT NOT NULL DEFAULT '[]',
    recorded_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_runs_track_time ON runs(track_id, total_time_ms ASC);
"""


class RunStore:
    def __init__(self, db_path: Path) -> None:
        self.db_path = db_path
        db_path.parent.mkdir(parents=True, exist_ok=True)
        with self.session() as conn:
            conn.executescript(SCHEMA_SQL)

    @contextmanager
    def session(self) -> Iterator[sqlite3.Connection]:
        conn = sqlite3.connect(str(self.db_path), check_same_thread=False)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA journal_mode = WAL;")
        try:
            yield conn
            conn.commit()
        except Exception:
            conn.rollback()
            raise
        finally:
            conn.close()
