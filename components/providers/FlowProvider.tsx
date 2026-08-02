"use client";

import { useRouter } from "next/navigation";
import { z } from "zod";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { COMPARISON_OFFERS, CURRENT_POLICY_SAMPLES } from "@/fixtures/policies";
import { SESSION_STORAGE_KEY } from "@/lib/constants";
import { evaluateFlowAccess, type AppRoute } from "@/lib/flow";
import { rankPolicies, type RankedPolicy } from "@/lib/ranking";
import {
  deleteUserState,
  exportUserState,
  importUserState,
  loadUserState,
  saveUserState,
} from "@/lib/storage";
import { CoverageKeySchema } from "@/lib/schema";
import type {
  ComparisonOfferId,
  CoverageKey,
  CurrentPolicySample,
  CurrentPolicySampleId,
  FlowStep,
  Policy,
  RankingPreferences,
  UserState,
} from "@/lib/schema";

export const COVERAGE_LABELS: Record<CoverageKey, string> = {
  bodilyInjury: "Bodily injury liability",
  propertyDamage: "Property damage liability",
  collision: "Collision",
  comprehensive: "Comprehensive",
  uninsuredMotorist: "Uninsured motorist",
  roadside: "Roadside assistance",
  rentalReimbursement: "Rental reimbursement",
  gap: "Loan / lease gap",
};

export const COVERAGE_KEYS = Object.keys(COVERAGE_LABELS) as CoverageKey[];
export type Criterion = "annualPremium" | "deductible" | "mustHaveMatch";
export type StorageStatus = "ready" | "unavailable" | "corrupt";
export type ClarificationKey =
  | "financed"
  | "replacementTransport"
  | "roadsideReliance"
  | "repairChoice"
  | "renewalWindow";

export interface ExtractedTerm {
  present: boolean;
  limitCents: number | null;
  deductibleCents: number | null;
  edited: boolean;
}
export interface ExtractedPolicy {
  annualPremiumCents: number;
  deductibleCents: number;
  annualPremiumEdited: boolean;
  deductibleEdited: boolean;
  terms: Record<CoverageKey, ExtractedTerm>;
}
export type Clarifications = Record<ClarificationKey, string>;

interface FlowContextValue {
  state: UserState | null;
  hydrated: boolean;
  storageStatus: StorageStatus;
  notice: string | null;
  selectedSample: CurrentPolicySample | null;
  samples: readonly CurrentPolicySample[];
  offers: readonly Policy[];
  ranked: readonly RankedPolicy[];
  extraction: ExtractedPolicy | null;
  clarifications: Partial<Clarifications>;
  begin: () => void;
  selectPersona: (id: CurrentPolicySampleId) => void;
  updatePolicyAmount: (key: "annualPremiumCents" | "deductibleCents", value: number) => void;
  updateTerm: (key: CoverageKey, patch: Partial<Omit<ExtractedTerm, "edited">>) => void;
  setClarification: (key: ClarificationKey, value: string) => void;
  currentPolicy: () => Policy | null;
  savePriorities: (order: readonly Criterion[], mustHaves: readonly CoverageKey[]) => void;
  acknowledge: () => void;
  toggleOffer: (id: ComparisonOfferId) => void;
  guard: (route: AppRoute) => void;
  go: (route: AppRoute) => void;
  exportSession: () => string | null;
  importSession: (serialized: string) => { ok: boolean; message: string };
  deleteSession: () => void;
}

const ExtractedTermSchema = z.object({
  present: z.boolean(),
  limitCents: z.number().int().nonnegative().nullable(),
  deductibleCents: z.number().int().nonnegative().nullable(),
  edited: z.boolean(),
}).strict();
const ExtractedPolicySchema = z.object({
  annualPremiumCents: z.number().int().nonnegative(),
  deductibleCents: z.number().int().nonnegative(),
  annualPremiumEdited: z.boolean(),
  deductibleEdited: z.boolean(),
  terms: z.record(CoverageKeySchema, ExtractedTermSchema),
}).strict();
const ClarificationsSchema = z.object({
  financed: z.enum(["yes", "no"]).optional(),
  replacementTransport: z.enum(["yes", "no"]).optional(),
  roadsideReliance: z.enum(["yes", "no"]).optional(),
  repairChoice: z.enum(["any-shop", "network-only"]).optional(),
  renewalWindow: z.enum(["under-30", "30-60", "over-60"]).optional(),
}).strict();
const PortableUiSchema = z.object({
  extraction: ExtractedPolicySchema.nullable(),
  clarifications: ClarificationsSchema,
}).strict();
const FlowEnvelopeSchema = z.object({
  format: z.literal("agent-bill-flow-session"),
  version: z.literal(1),
  core: z.unknown(),
  ui: PortableUiSchema,
}).strict();

const FlowContext = createContext<FlowContextValue | null>(null);
const UI_STORAGE_KEY = "agent-bill:flow-ui:v1";
const memoryCache: {
  state: UserState | null;
  extraction: ExtractedPolicy | null;
  clarifications: Partial<Clarifications>;
  notice: string | null;
} = { state: null, extraction: null, clarifications: {}, notice: null };

const pathToStep = (route: AppRoute): FlowStep => {
  if (route === "/") return "what-this-is";
  if (route.startsWith("/offer/")) return "offer";
  return route.slice(1) as FlowStep;
};

function secureSessionId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (value) => value.toString(16).padStart(2, "0"));
  return [hex.slice(0, 4), hex.slice(4, 6), hex.slice(6, 8), hex.slice(8, 10), hex.slice(10, 16)]
    .map((part) => part.join(""))
    .join("-");
}

function blankState(step: FlowStep): UserState {
  return {
    schemaVersion: 1,
    sessionId: secureSessionId(),
    currentStep: step,
    comparisonAcknowledged: false,
    selectedCurrentSampleId: null,
    priorities: null,
    selectedPolicyIds: [],
    updatedAt: new Date().toISOString(),
  };
}

function extractionFrom(sample: CurrentPolicySample): ExtractedPolicy {
  return {
    annualPremiumCents: sample.policy.annualPremiumCents,
    deductibleCents: sample.policy.deductibleCents,
    annualPremiumEdited: false,
    deductibleEdited: false,
    terms: Object.fromEntries(
      COVERAGE_KEYS.map((key) => [
        key,
        { ...sample.policy.coverageTerms[key], edited: false },
      ]),
    ) as Record<CoverageKey, ExtractedTerm>,
  };
}

export function FlowProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [state, setState] = useState<UserState | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [storageStatus, setStorageStatus] = useState<StorageStatus>("ready");
  const [notice, setNotice] = useState<string | null>(null);
  const [extraction, setExtraction] = useState<ExtractedPolicy | null>(null);
  const [clarifications, setClarifications] = useState<Partial<Clarifications>>({});

  useEffect(() => {
    let storageAvailable = true;
    let loaded: UserState | null = memoryCache.state;
    let restoredExtraction = memoryCache.extraction;
    let restoredClarifications = memoryCache.clarifications;
    let restoredNotice = memoryCache.notice;
    try {
      const probe = "agent-bill:flow-probe";
      window.sessionStorage.setItem(probe, "1");
      window.sessionStorage.removeItem(probe);
      const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
      loaded = loadUserState(window.sessionStorage);
      if (raw && !loaded) {
        deleteUserState(window.sessionStorage);
        window.sessionStorage.removeItem(UI_STORAGE_KEY);
        restoredNotice = "We found unreadable session data and safely discarded it. Start again when you are ready.";
      }
      const uiRaw = window.sessionStorage.getItem(UI_STORAGE_KEY);
      if (uiRaw) {
        try {
          const parsed = PortableUiSchema.parse(JSON.parse(uiRaw) as unknown);
          restoredExtraction = parsed.extraction;
          restoredClarifications = parsed.clarifications;
        } catch {
          window.sessionStorage.removeItem(UI_STORAGE_KEY);
          restoredExtraction = null;
          restoredClarifications = {};
          restoredNotice = "Saved reviewed inputs were invalid, so the source values were safely restored.";
        }
      }
    } catch {
      storageAvailable = false;
      restoredNotice = memoryCache.notice ?? "Private browser storage is unavailable. You can continue in this tab; export before closing it.";
    }
    const sample = CURRENT_POLICY_SAMPLES.find((candidate) => candidate.id === loaded?.selectedCurrentSampleId);
    if (!restoredExtraction && sample) restoredExtraction = extractionFrom(sample);
    memoryCache.state = loaded;
    memoryCache.extraction = restoredExtraction;
    memoryCache.clarifications = restoredClarifications;
    memoryCache.notice = restoredNotice;
    queueMicrotask(() => {
      if (!storageAvailable) setStorageStatus("unavailable");
      setState(loaded);
      setExtraction(restoredExtraction);
      setClarifications(restoredClarifications);
      setNotice(restoredNotice);
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    memoryCache.state = state;
    memoryCache.extraction = extraction;
    memoryCache.clarifications = clarifications;
    if (!state || storageStatus !== "ready") return;
    try {
      saveUserState(state, window.sessionStorage);
      window.sessionStorage.setItem(UI_STORAGE_KEY, JSON.stringify({ extraction, clarifications }));
    } catch {
      const nextNotice = "Changes remain available in this tab, but browser storage stopped accepting updates.";
      memoryCache.notice = nextNotice;
      queueMicrotask(() => {
        setStorageStatus("unavailable");
        setNotice(nextNotice);
      });
    }
  }, [clarifications, extraction, hydrated, state, storageStatus]);

  const selectedSample = useMemo(
    () => CURRENT_POLICY_SAMPLES.find((sample) => sample.id === state?.selectedCurrentSampleId) ?? null,
    [state?.selectedCurrentSampleId],
  );

  const persistState = useCallback((next: UserState) => {
    const stamped = { ...next, updatedAt: new Date().toISOString() };
    memoryCache.state = stamped;
    setState(stamped);
    if (storageStatus === "ready") {
      try { saveUserState(stamped, window.sessionStorage); } catch { /* The effect exposes the fallback state. */ }
    }
  }, [storageStatus]);

  const persistUi = useCallback((nextExtraction: ExtractedPolicy | null, nextClarifications: Partial<Clarifications>) => {
    memoryCache.extraction = nextExtraction;
    memoryCache.clarifications = nextClarifications;
    if (storageStatus === "ready") {
      try { window.sessionStorage.setItem(UI_STORAGE_KEY, JSON.stringify({ extraction: nextExtraction, clarifications: nextClarifications })); } catch { /* In-memory cache remains authoritative. */ }
    }
  }, [storageStatus]);

  const go = useCallback((route: AppRoute) => {
    if (state) persistState({ ...state, currentStep: pathToStep(route) });
    persistUi(extraction, clarifications);
    router.push(route);
  }, [clarifications, extraction, persistState, persistUi, router, state]);

  const begin = useCallback(() => {
    if (storageStatus === "ready") { memoryCache.notice = null; setNotice(null); }
    if (!state) persistState(blankState("start"));
    router.push("/policy");
  }, [persistState, router, state, storageStatus]);

  const selectPersona = useCallback((id: CurrentPolicySampleId) => {
    const sample = CURRENT_POLICY_SAMPLES.find((candidate) => candidate.id === id);
    if (!sample) return;
    if (storageStatus === "ready") { memoryCache.notice = null; setNotice(null); }
    const current = state ?? blankState("policy");
    persistState({
      ...current,
      selectedCurrentSampleId: id,
      priorities: null,
      comparisonAcknowledged: false,
      selectedPolicyIds: [],
      currentStep: "extraction",
    });
    const parsed = extractionFrom(sample);
    setExtraction(parsed);
    setClarifications({});
    persistUi(parsed, {});
    router.push("/extraction");
  }, [persistState, persistUi, router, state, storageStatus]);

  const updatePolicyAmount = useCallback((key: "annualPremiumCents" | "deductibleCents", value: number) => {
    setExtraction((current) => {
      if (!current) return current;
      const nextValue = Math.max(0, Math.round(value));
      const originalValue = selectedSample?.policy[key];
      return {
        ...current,
        [key]: nextValue,
        [key === "annualPremiumCents" ? "annualPremiumEdited" : "deductibleEdited"]: originalValue === undefined || nextValue !== originalValue,
      };
    });
  }, [selectedSample]);

  const updateTerm = useCallback((key: CoverageKey, patch: Partial<Omit<ExtractedTerm, "edited">>) => {
    setExtraction((current) => {
      if (!current) return current;
      const next = { ...current.terms[key], ...patch };
      const original = selectedSample?.policy.coverageTerms[key];
      const edited = !original || next.present !== original.present || next.limitCents !== original.limitCents || next.deductibleCents !== original.deductibleCents;
      return { ...current, terms: { ...current.terms, [key]: { ...next, edited } } };
    });
  }, [selectedSample]);

  const setClarification = useCallback((key: ClarificationKey, value: string) => {
    setClarifications((current) => ({ ...current, [key]: value }));
    const coverageEffect: Partial<Record<ClarificationKey, CoverageKey>> = {
      financed: "gap",
      replacementTransport: "rentalReimbursement",
      roadsideReliance: "roadside",
    };
    const coverage = coverageEffect[key];
    if (coverage) {
      setExtraction((current) => {
        if (!current) return current;
        const existing = current.terms[coverage];
        const original = selectedSample?.policy.coverageTerms[coverage];
        const next = {
          ...existing,
          present: value === "yes",
          limitCents: existing.limitCents,
          deductibleCents: existing.deductibleCents,
        };
        const edited = !original || next.present !== original.present || next.limitCents !== original.limitCents || next.deductibleCents !== original.deductibleCents;
        return { ...current, terms: { ...current.terms, [coverage]: { ...next, edited } } };
      });
    }
  }, [selectedSample]);

  const currentPolicy = useCallback((): Policy | null => {
    if (!selectedSample || !extraction) return selectedSample?.policy ?? null;
    const coverages = Object.fromEntries(COVERAGE_KEYS.map((key) => [key, extraction.terms[key].present])) as Policy["coverages"];
    const coverageTerms = Object.fromEntries(COVERAGE_KEYS.map((key) => {
      const term = extraction.terms[key];
      return [key, {
        present: term.present,
        limitCents: term.present ? term.limitCents : null,
        deductibleCents: term.present ? term.deductibleCents : null,
      }];
    })) as Policy["coverageTerms"];
    return {
      ...selectedSample.policy,
      annualPremiumCents: extraction.annualPremiumCents,
      deductibleCents: extraction.deductibleCents,
      coverages,
      coverageTerms,
      repairModel: clarifications.repairChoice === "any-shop" ? "any-shop" : selectedSample.policy.repairModel,
    };
  }, [clarifications.repairChoice, extraction, selectedSample]);

  const savePriorities = useCallback((order: readonly Criterion[], mustHaves: readonly CoverageKey[]) => {
    if (order.length !== 3 || new Set(order).size !== 3) return;
    const weights = Object.fromEntries(order.map((criterion, index) => [criterion, index === 0 ? 3 : index === 1 ? 1 : 0])) as RankingPreferences["weights"];
    const current = state ?? blankState("priorities");
    persistState({
      ...current,
      priorities: { weights, mustHaveCoverages: [...mustHaves] },
      comparisonAcknowledged: false,
      currentStep: "acknowledge",
    });
    router.push("/acknowledge");
  }, [persistState, router, state]);

  const acknowledge = useCallback(() => {
    if (!state) return;
    persistState({ ...state, comparisonAcknowledged: true, currentStep: "compare" });
    router.push("/compare");
  }, [persistState, router, state]);

  const toggleOffer = useCallback((id: ComparisonOfferId) => {
    if (!state) return;
    const selected = state.selectedPolicyIds.includes(id);
    persistState({
      ...state,
      selectedPolicyIds: selected
        ? state.selectedPolicyIds.filter((candidate) => candidate !== id)
        : [...state.selectedPolicyIds, id].slice(-3),
    });
  }, [persistState, state]);

  const guard = useCallback((route: AppRoute) => {
    if (!hydrated) return;
    const decision = evaluateFlowAccess(route, state);
    if (!decision.allowed && decision.redirectTo) {
      const nextNotice = "That step needs earlier choices, so we brought you to the next required step.";
      memoryCache.notice = nextNotice;
      setNotice(nextNotice);
      router.replace(decision.redirectTo);
    }
  }, [hydrated, router, state]);

  const ranked = useMemo(() => state?.priorities ? rankPolicies(COMPARISON_OFFERS, state.priorities) : [], [state]);

  const exportSession = useCallback(() => {
    if (!state) return null;
    return JSON.stringify({
      format: "agent-bill-flow-session",
      version: 1,
      core: JSON.parse(exportUserState(state)) as unknown,
      ui: { extraction, clarifications },
    }, null, 2);
  }, [clarifications, extraction, state]);
  const importSession = useCallback((serialized: string) => {
    try {
      const unknownPayload: unknown = JSON.parse(serialized);
      const appearsWrapped = typeof unknownPayload === "object" && unknownPayload !== null && "format" in unknownPayload;
      const envelope = appearsWrapped ? FlowEnvelopeSchema.parse(unknownPayload) : null;
      const imported = importUserState(envelope ? JSON.stringify(envelope.core) : serialized);
      const sample = CURRENT_POLICY_SAMPLES.find((candidate) => candidate.id === imported.selectedCurrentSampleId);
      const restoredExtraction = envelope ? envelope.ui.extraction : sample ? extractionFrom(sample) : null;
      const restoredClarifications = envelope ? envelope.ui.clarifications : {};
      persistState(imported);
      setExtraction(restoredExtraction);
      setClarifications(restoredClarifications);
      persistUi(restoredExtraction, restoredClarifications);
      return { ok: true, message: "Session imported with its reviewed inputs and clarification answers." };
    } catch {
      return { ok: false, message: "That file is not a valid Agent Bill sample-session export." };
    }
  }, [persistState, persistUi]);

  const deleteSession = useCallback(() => {
    try {
      deleteUserState(window.sessionStorage);
      window.sessionStorage.removeItem(UI_STORAGE_KEY);
    } catch { /* Memory state still clears. */ }
    memoryCache.state = null;
    memoryCache.extraction = null;
    memoryCache.clarifications = {};
    memoryCache.notice = "This tab's sample session was deleted.";
    setState(null);
    setExtraction(null);
    setClarifications({});
    setNotice(memoryCache.notice);
  }, []);

  const value = useMemo<FlowContextValue>(() => ({
    state,
    hydrated,
    storageStatus,
    notice,
    selectedSample,
    samples: CURRENT_POLICY_SAMPLES,
    offers: COMPARISON_OFFERS,
    ranked,
    extraction,
    clarifications,
    begin,
    selectPersona,
    updatePolicyAmount,
    updateTerm,
    setClarification,
    currentPolicy,
    savePriorities,
    acknowledge,
    toggleOffer,
    guard,
    go,
    exportSession,
    importSession,
    deleteSession,
  }), [
    acknowledge, begin, clarifications, currentPolicy, deleteSession, exportSession,
    extraction, go, guard, hydrated, importSession, notice, ranked, savePriorities,
    selectPersona, selectedSample, setClarification, state, storageStatus, toggleOffer,
    updatePolicyAmount, updateTerm,
  ]);

  return <FlowContext.Provider value={value}>{children}</FlowContext.Provider>;
}

export function useFlow(): FlowContextValue {
  const context = useContext(FlowContext);
  if (!context) throw new Error("useFlow must be used inside FlowProvider");
  return context;
}