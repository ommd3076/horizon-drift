import { describe, expect, it } from "vitest";
import { sanitizeCallsign } from "../src/game/settings";

describe("pilot settings", () => {
  it("strips unsafe characters and caps callsign length", () => {
    expect(sanitizeCallsign("Nova<script>01!")).toBe("Novascript01");
    expect(sanitizeCallsign("   ")).toBe("Pilot-01");
    expect(sanitizeCallsign("ABCDEFGHIJKLMNOPQRSTUVWXYZ")).toHaveLength(16);
  });
});
