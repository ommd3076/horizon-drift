# Circuit Design Notes

Each circuit is represented as a closed centripetal `CatmullRomCurve3` control-point loop normalized to `t ∈ [0, 1)`. Lateral offset spans `[-trackWidth/2, +trackWidth/2]` inside soft reflective guardrails.

| Circuit | Difficulty | Width | Control Points | Hazards | Par Time |
|---|---|---:|---:|---:|---:|
| Helios Ring | Cadet | 26 | 8 | 4 | 00:42.000 |
| Kepler Slalom | Veteran | 23 | 9 | 6 | 00:47.000 |
| Meridian Canyon | Apex | 21 | 10 | 8 | 00:51.000 |

All circuits are checked by `tests/tracks.test.ts` to guarantee at least one checkpoint arch, boost gate, and sufficient hazard density.
