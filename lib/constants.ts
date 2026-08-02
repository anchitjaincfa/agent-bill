export const PRODUCT_NAME = "Agent Bill";

export const SESSION_STORAGE_KEY = "agent-bill:sample-session:v1";

export const DISCLOSURE_CHANNELS = [
  "entry-panel",
  "persistent-header",
  "comparison-acknowledgement",
  "print-card-badge",
] as const;

export const UI_COPY = {
  sampleBadge: "FICTIONAL SAMPLE",
  educationalOnly: "Educational sample comparison.",
  noTransaction:
    "This learning experience does not enroll anyone or complete a transaction.",
  comparisonAcknowledgement:
    "I understand these policies and carriers are fictional samples for learning.",
  noSelectionToken: "none selected",
  notBuiltToken: "not built",
  printBadge: "FICTIONAL SAMPLE - EDUCATIONAL",
} as const;

export const CORE_ROUTES_V0_1 = [
  "/",
  "/import",
  "/extracted",
  "/priorities",
  "/offers",
  "/compare",
] as const;

export const CONTEXT_ROUTES_V0_2 = [
  "/blueprint",
  "/switching",
  "/renewal",
  "/manage",
] as const;

export const MAX_COMPARE_POLICIES = 5;
export const SESSION_SCHEMA_VERSION = 1;
