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
    | "needs-comparison-acknowledgement";
}

export function evaluateFlowAccess(
  route: AppRoute,
  state: UserState | null
): FlowDecision {
  if (
    route === "/" ||
    route === "/start" ||
    route === "/policy" ||
    route === "/blueprint" ||
    route === "/switching" ||
    route === "/renewal" ||
    route === "/manage"
  ) {
    return { allowed: true, redirectTo: null, reason: "allowed" };
  }

  if (state === null || state.selectedCurrentSampleId === null) {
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
