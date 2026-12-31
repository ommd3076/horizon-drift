"""Pydantic validation schemas for leaderboard submission and ghost replay."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

TrackId = Literal["helios-ring", "kepler-slalom", "meridian-canyon"]


class GhostPoint(BaseModel):
    timeMs: int = Field(..., ge=0, le=600000)
    t: float = Field(..., ge=0.0, le=1.0)
    lateral: float = Field(..., ge=-20.0, le=20.0)
    bank: float = Field(..., ge=-1.5, le=1.5)


class RunSubmit(BaseModel):
    track_id: TrackId
    pilot_name: str = Field(..., min_length=1, max_length=24)
    total_time_ms: int = Field(..., ge=10000, le=600000)
    best_lap_ms: int = Field(..., ge=3000, le=300000)
    cells_collected: int = Field(default=0, ge=0, le=50)
    ghost: list[GhostPoint] = Field(default_factory=list, max_length=1500)
