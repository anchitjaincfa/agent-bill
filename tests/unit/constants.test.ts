import { describe, expect, it } from "vitest";
import {
  CORE_ROUTES_V0_1,
  DISCLOSURE_CHANNELS,
  UI_COPY,
} from "../../lib/constants";

describe("product constants", () => {
  it("pins the final core topology and exactly four disclosure channels", () => {
    expect(CORE_ROUTES_V0_1).toEqual([
      "/",
      "/start",
      "/policy",
      "/extraction",
      "/clarify",
      "/priorities",
      "/acknowledge",
      "/compare",
      "/offer/[id]",
    ]);
    expect(DISCLOSURE_CHANNELS).toEqual([
      "ribbon",
      "offer-card-badge",
      "comparison-acknowledgement",
      "score-explainer",
    ]);
  });

  it("keeps prohibited transactional words out of visible constants", () => {
    const visibleCopy = Object.values(UI_COPY).join(" ").toLowerCase();
    for (const forbidden of ["quote", "buy", "purchase", "recommend", "best"]) {
      expect(visibleCopy).not.toContain(forbidden);
    }
  });
});
