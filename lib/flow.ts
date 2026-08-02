import type { UserState } from "./schema";

export type AppRoute =
  | "/"
  | "/start"
  | "/policy"
  | "/extraction"
  | "/clarify"
  | "/priorities"
  | "/acknowledge"
  | "/compare"
  | `/offer/${string}`
  | "/blueprint"
  | "/switching"
  | "/renewal"
  | "/manage";

export interface FlowDecision {
  allowed: boolean;
  redirectTo: AppRoute | null;
  reason:
    | "allowed"
    | "needs-policy"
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
  if (route === "/" || route === "/start" || route === "/policy") {
    return { allowed: true, redirectTo: null, reason: "allowed" };
  }

  if (state === null || state.importedPolicy === null) {
    return { allowed: false, redirectTo: "/policy", reason: "needs-policy" };
  }

  if (
    route === "/extraction" ||
    route === "/clarify" ||
    route === "/priorities"
  ) {
    return { allowed: true, redirectTo: null, reason: "allowed" };
  }

  if (state.priorities === null) {
    return {
      allowed: false,
      redirectTo: "/priorities",
      reason: "needs-priorities",
    };
  }

  if (route === "/acknowledge") {
    return { allowed: true, redirectTo: null, reason: "allowed" };
  }

  if (!hasOffers(state)) {
    return {
      allowed: false,
      redirectTo: "/acknowledge",
      reason: "needs-offers",
    };
  }

  if (
    (route === "/compare" || route.startsWith("/offer/")) &&
    !state.comparisonAcknowledged
  ) {
    return {
      allowed: false,
      redirectTo: "/acknowledge",
      reason: "needs-comparison-acknowledgement",
    };
  }

  return { allowed: true, redirectTo: null, reason: "allowed" };
}
