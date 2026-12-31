import { HELIOS_RING } from "./heliosRing";
import { KEPLER_SLALOM } from "./keplerSlalom";
import { MERIDIAN_CANYON } from "./meridianCanyon";
import type { TrackId, TrackSpec } from "../types";

export const TRACKS: TrackSpec[] = [HELIOS_RING, KEPLER_SLALOM, MERIDIAN_CANYON];

export function getTrackById(id: TrackId): TrackSpec {
  return TRACKS.find((track) => track.id === id) ?? HELIOS_RING;
}
