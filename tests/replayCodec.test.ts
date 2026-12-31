import { describe, expect, it } from "vitest";
import { decodeReplay, encodeReplay } from "../src/game/replayCodec";

describe("replay codec", () => {
  it("roundtrips valid version-1 ghost replays", () => {
    const encoded = encodeReplay({
      version: 1,
      trackId: "helios-ring",
      pilotName: "Kestrel",
      samples: [{ timeMs: 0, t: 0.01, lateral: 0, bank: 0 }],
    });
    const decoded = decodeReplay(encoded);
    expect(decoded.pilotName).toBe("Kestrel");
    expect(decoded.samples).toHaveLength(1);
  });

  it("rejects malformed or empty replay payloads", () => {
    expect(() => decodeReplay('{"version":2}')).toThrow();
    expect(() => decodeReplay('{"version":1,"trackId":"helios-ring","samples":[]}')).toThrow();
  });
});
