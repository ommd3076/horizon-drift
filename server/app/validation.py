"""Anti-cheat sanity validators for submitted orbital race runs."""

from __future__ import annotations

from app.schemas import RunSubmit

TRACK_MIN_LAP_MS = {
    "helios-ring": 7500,
    "kepler-slalom": 8200,
    "meridian-canyon": 9000,
}


def validate_run_plausibility(payload: RunSubmit) -> tuple[bool, str | None]:
    """Reject physically impossible lap times or inconsistent total/lap ratios."""
    floor_ms = TRACK_MIN_LAP_MS[payload.track_id]
    if payload.best_lap_ms < floor_ms:
        return False, f"Best lap below physical floor ({floor_ms} ms) for {payload.track_id}."
    if payload.total_time_ms < payload.best_lap_ms * 3:
        return False, "Total 3-lap time cannot be less than three times the best lap."
    return True, None
