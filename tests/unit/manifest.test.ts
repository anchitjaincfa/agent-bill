import { describe, expect, it } from "vitest";
import {
  buildFixtureManifest,
  PINNED_FIXTURE_MANIFEST,
  verifyFixtureManifest,
} from "../../fixtures";

describe("fixture manifest", () => {
  it("matches committed golden hashes", () => {
    expect(buildFixtureManifest()).toEqual(PINNED_FIXTURE_MANIFEST);
    expect(verifyFixtureManifest()).toBe(true);
  });

  it("detects fixture manifest drift", () => {
    expect(
      verifyFixtureManifest({
        ...PINNED_FIXTURE_MANIFEST,
        combinedHash: "00000000",
      })
    ).toBe(false);
  });
});
