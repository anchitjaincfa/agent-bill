import { describe, expect, it } from "vitest";
import {
  buildFixtureManifest,
  FIXTURE_MANIFEST,
  verifyFixtureManifest,
} from "../../fixtures";

describe("fixture manifest", () => {
  it("is deterministic and self-verifying", () => {
    expect(buildFixtureManifest()).toEqual(buildFixtureManifest());
    expect(verifyFixtureManifest()).toBe(true);
    expect(FIXTURE_MANIFEST.carrierCount).toBe(8);
    expect(FIXTURE_MANIFEST.currentPolicySampleCount).toBe(5);
    expect(FIXTURE_MANIFEST.comparisonOfferCount).toBe(8);
    expect(FIXTURE_MANIFEST.combinedHash).toMatch(/^[0-9a-f]{8}$/);
  });

  it("detects a pinned manifest mismatch", () => {
    expect(
      verifyFixtureManifest({
        ...FIXTURE_MANIFEST,
        combinedHash: "00000000",
      })
    ).toBe(false);
  });
});
