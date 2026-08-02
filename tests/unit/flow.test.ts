import { describe, expect, it } from "vitest";
import { evaluateFlowAccess } from "../../lib/flow";
import type { RankingPreferences, UserState } from "../../lib/schema";

const priorities: RankingPreferences = {
  mustHaveCoverages: [],
  weights: { annualPremium: 0, deductible: 0, mustHaveMatch: 0 },
};

function state(overrides: Partial<UserState> = {}): UserState {
  return {
    schemaVersion: 1,
    sessionId: "c91e8654-2737-4ec1-a4e7-0294df927d84",
    currentStep: "start",
    comparisonAcknowledged: false,
    selectedCurrentSampleId: null,
    priorities: null,
    selectedPolicyIds: [],
    updatedAt: "2026-08-01T12:00:00.000Z",
    ...overrides,
  };
}

describe("pedagogical flow guard", () => {
  it("keeps entry, sample selection, context, and manage routes open", () => {
    for (const route of [
      "/",
      "/start",
      "/policy",
      "/blueprint",
      "/switching",
      "/renewal",
      "/manage",
    ] as const) {
      expect(evaluateFlowAccess(route, null)).toEqual({
        allowed: true,
        redirectTo: null,
        reason: "allowed",
      });
    }
  });

  it("keeps contextual routes open from every flow-gate state", () => {
    const flowStates: (UserState | null)[] = [null];

    for (const selectedCurrentSampleId of [
      null,
      "urban-renter-low-limits",
    ] as const) {
      for (const statePriorities of [null, priorities] as const) {
        for (const comparisonAcknowledged of [false, true] as const) {
          flowStates.push(
            state({
              selectedCurrentSampleId,
              priorities: statePriorities,
              comparisonAcknowledged,
            })
          );
        }
      }
    }

    for (const route of ["/switching", "/renewal"] as const) {
      for (const flowState of flowStates) {
        expect(evaluateFlowAccess(route, flowState)).toEqual({
          allowed: true,
          redirectTo: null,
          reason: "allowed",
        });
      }
    }
  });

  it("orders policy, extraction, clarification, and priorities", () => {
    expect(evaluateFlowAccess("/priorities", state())).toEqual({
      allowed: false,
      redirectTo: "/policy",
      reason: "needs-policy",
    });
    expect(
      evaluateFlowAccess(
        "/priorities",
        state({ selectedCurrentSampleId: "urban-renter-low-limits" })
      ).allowed
    ).toBe(true);
  });

  it("redirects to priorities before the single acknowledgement", () => {
    expect(
      evaluateFlowAccess(
        "/acknowledge",
        state({ selectedCurrentSampleId: "urban-renter-low-limits" })
      )
    ).toEqual({
      allowed: false,
      redirectTo: "/priorities",
      reason: "needs-priorities",
    });
  });

  it("uses the single acknowledgement before compare and offer details", () => {
    const ready = state({
      selectedCurrentSampleId: "urban-renter-low-limits",
      priorities,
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
