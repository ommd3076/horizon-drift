export type DifficultyPreset = "standard" | "pro";

export interface PilotSettings {
  callsign: string;
  difficulty: DifficultyPreset;
  showGhost: boolean;
  cameraShake: boolean;
}

const KEY = "horizon_drift_settings_v1";

export const DEFAULT_SETTINGS: PilotSettings = {
  callsign: "Pilot-01",
  difficulty: "standard",
  showGhost: true,
  cameraShake: true,
};

export function sanitizeCallsign(raw: string): string {
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 16);
  return cleaned || DEFAULT_SETTINGS.callsign;
}

export function loadSettings(): PilotSettings {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<PilotSettings>;
    return {
      callsign: sanitizeCallsign(parsed.callsign ?? DEFAULT_SETTINGS.callsign),
      difficulty: parsed.difficulty === "pro" ? "pro" : "standard",
      showGhost: parsed.showGhost !== false,
      cameraShake: parsed.cameraShake !== false,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(next: PilotSettings): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // ignore quota failure
  }
}
