import { describe, expect, it } from "vitest";
import {
  COMPARISON_OFFERS,
  CURRENT_POLICY_SAMPLES,
} from "../../fixtures";
import { evaluateFlowAccess } from "../../lib/flow";
import type { RankingPreferences, UserState } from "../../lib/schema";

const priorities: RankingPreferences = {
  mustHaveCoverages: [],
  weights: {
    annualPremium: 0,
    deductible: 0,
    mustHaveMatch: 0,
  },
};

function state(overrides: Partial<UserState> = {}): UserState {
  return {
    schemaVersion: 1,
    sessionId: "c91e8654-2737-4ec1-a4e7-0294df927d84",
    currentStep: "start",
    comparisonAcknowledged: false,
    importedPolicy: null,
    priorities: null,
    selectedPolicyIds: [],
    updatedAt: "2026-08-01T12:00:00.000Z",
    ...overrides,
  };
}

describe("pedagogical flow guard", () => {
  it("keeps entry, start, and policy routes open", () => {
    expect(evaluateFlowAccess("/", null).allowed).toBe(true);
    expect(evaluateFlowAccess("/start", null).allowed).toBe(true);
    expect(evaluateFlowAccess("/policy", null).allowed).toBe(true);
  });

  it("orders policy, extraction, clarification, and priorities", () => {
    expect(evaluateFlowAccess("/priorities", state()).redirectTo).toBe("/policy");
    expect(
      evaluateFlowAccess(
        "/priorities",
        state({ importedPolicy: CURRENT_POLICY_SAMPLES[0].policy })
      ).allowed
    ).toBe(true);
  });

  it("uses the single acknowledgement before compare and offer details", () => {
    const ready = state({
      importedPolicy: CURRENT_POLICY_SAMPLES[0].policy,
      priorities,
      selectedPolicyIds: COMPARISON_OFFERS.map((offer) => offer.id),
    });
    expect(evaluateFlowAccess("/compare", ready).reason).toBe(
      "needs-comparison-acknowledgement"
    );
    expect(
      evaluateFlowAccess("/offer/harbor-balanced", {
        ...ready,
        comparisonAcknowledged: true,
      }).allowed
    ).toBe(true);
  });
});
