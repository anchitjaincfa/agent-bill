import { describe, expect, it } from "vitest";
import { SAMPLE_POLICIES } from "../../fixtures";
import { evaluateFlowAccess } from "../../lib/flow";
import type { RankingPreferences, UserState } from "../../lib/schema";

const priorities: RankingPreferences = {
  mustHaveCoverages: [],
  preferredServiceModel: null,
  preferredRepairModel: null,
  weights: {
    annualPremium: 0,
    deductible: 0,
    mustHaveMatch: 0,
    serviceModelMatch: 0,
    repairModelMatch: 0,
  },
};

function state(overrides: Partial<UserState> = {}): UserState {
  return {
    schemaVersion: 1,
    sessionId: "c91e8654-2737-4ec1-a4e7-0294df927d84",
    currentStep: "import",
    comparisonAcknowledged: false,
    importedPolicy: null,
    priorities: null,
    selectedPolicyIds: [],
    updatedAt: "2026-08-01T12:00:00.000Z",
    ...overrides,
  };
}

describe("pedagogical flow guard", () => {
  it("keeps the entry and import routes open", () => {
    expect(evaluateFlowAccess("/", null).allowed).toBe(true);
    expect(evaluateFlowAccess("/import", null).allowed).toBe(true);
  });

  it("orders extraction before priorities and priorities before offers", () => {
    expect(evaluateFlowAccess("/priorities", state()).redirectTo).toBe("/import");
    expect(
      evaluateFlowAccess(
        "/offers",
        state({ importedPolicy: SAMPLE_POLICIES[0] })
      ).redirectTo
    ).toBe("/priorities");
  });

  it("uses the single comparison acknowledgement only for compare", () => {
    const ready = state({
      importedPolicy: SAMPLE_POLICIES[0],
      priorities,
      selectedPolicyIds: ["harbor-balanced"],
    });
    expect(evaluateFlowAccess("/compare", ready).reason).toBe(
      "needs-comparison-acknowledgement"
    );
    expect(
      evaluateFlowAccess("/compare", {
        ...ready,
        comparisonAcknowledged: true,
      }).allowed
    ).toBe(true);
  });
});
