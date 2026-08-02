import type { UserState } from "./schema";

export type AppRoute =
  | "/"
  | "/import"
  | "/extracted"
  | "/priorities"
  | "/offers"
  | "/compare"
  | "/blueprint"
  | "/switching"
  | "/renewal"
  | "/manage";

export interface FlowDecision {
  allowed: boolean;
  redirectTo: AppRoute | null;
  reason:
    | "allowed"
    | "needs-import"
    | "needs-priorities"
    | "needs-offers"
    | "needs-comparison-acknowledgement";
}

function hasOffers(state: UserState): boolean {
  return state.selectedPolicyIds.length > 0;
}

export function evaluateFlowAccess(
  route: AppRoute,
  state: UserState | null
): FlowDecision {
  if (route === "/" || route === "/import") {
    return { allowed: true, redirectTo: null, reason: "allowed" };
  }

  if (state === null || state.importedPolicy === null) {
    return { allowed: false, redirectTo: "/import", reason: "needs-import" };
  }

  if (route === "/extracted" || route === "/priorities") {
    return { allowed: true, redirectTo: null, reason: "allowed" };
  }

  if (state.priorities === null) {
    return {
      allowed: false,
      redirectTo: "/priorities",
      reason: "needs-priorities",
    };
  }

  if (route === "/offers") {
    return { allowed: true, redirectTo: null, reason: "allowed" };
  }

  if (!hasOffers(state)) {
    return { allowed: false, redirectTo: "/offers", reason: "needs-offers" };
  }

  if (route === "/compare" && !state.comparisonAcknowledged) {
    return {
      allowed: false,
      redirectTo: "/offers",
      reason: "needs-comparison-acknowledgement",
    };
  }

  return { allowed: true, redirectTo: null, reason: "allowed" };
}
