"use client";

import { useRouter } from "next/navigation";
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

const FlowContext = createContext<FlowContextValue | null>(null);
const UI_STORAGE_KEY = "agent-bill:flow-ui:v1";

const pathToStep = (route: AppRoute): FlowStep => {
  if (route === "/") return "what-this-is";
  if (route.startsWith("/offer/")) return "offer";
  return route.slice(1) as FlowStep;
};

function blankState(step: FlowStep): UserState {
  return {
    schemaVersion: 1,
    sessionId: crypto.randomUUID(),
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
    try {
      const probe = "agent-bill:flow-probe";
      window.sessionStorage.setItem(probe, "1");
      window.sessionStorage.removeItem(probe);
      const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
      const loaded = loadUserState(window.sessionStorage);
      if (raw && !loaded) {
        setStorageStatus("corrupt");
        setNotice("We found unreadable session data and safely discarded it. Start again when you are ready.");
      }
      setState(loaded);
      const uiRaw = window.sessionStorage.getItem(UI_STORAGE_KEY);
      if (uiRaw) {
        try {
          const parsed = JSON.parse(uiRaw) as {
            extraction?: ExtractedPolicy;
            clarifications?: Partial<Clarifications>;
          };
          if (parsed.extraction) setExtraction(parsed.extraction);
          if (parsed.clarifications) setClarifications(parsed.clarifications);
        } catch {
          window.sessionStorage.removeItem(UI_STORAGE_KEY);
        }
      }
    } catch {
      setStorageStatus("unavailable");
      setNotice("Private browser storage is unavailable. You can continue for this tab, but refresh and export may not work.");
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated || !state || storageStatus !== "ready") return;
    try {
      saveUserState(state, window.sessionStorage);
      window.sessionStorage.setItem(UI_STORAGE_KEY, JSON.stringify({ extraction, clarifications }));
    } catch {
      setStorageStatus("unavailable");
      setNotice("Changes remain in this page, but browser storage stopped accepting updates.");
    }
  }, [clarifications, extraction, hydrated, state, storageStatus]);

  const selectedSample = useMemo(
    () => CURRENT_POLICY_SAMPLES.find((sample) => sample.id === state?.selectedCurrentSampleId) ?? null,
    [state?.selectedCurrentSampleId],
  );

  const persistState = useCallback((next: UserState) => {
    setState({ ...next, updatedAt: new Date().toISOString() });
  }, []);

  const go = useCallback((route: AppRoute) => {
    setState((current) => current ? {
      ...current,
      currentStep: pathToStep(route),
      updatedAt: new Date().toISOString(),
    } : current);
    router.push(route);
  }, [router]);

  const begin = useCallback(() => {
    if (!state) persistState(blankState("start"));
    router.push("/policy");
  }, [persistState, router, state]);

  const selectPersona = useCallback((id: CurrentPolicySampleId) => {
    const sample = CURRENT_POLICY_SAMPLES.find((candidate) => candidate.id === id);
    if (!sample) return;
    const current = state ?? blankState("policy");
    persistState({
      ...current,
      selectedCurrentSampleId: id,
      priorities: null,
      comparisonAcknowledged: false,
      selectedPolicyIds: [],
      currentStep: "extraction",
    });
    setExtraction(extractionFrom(sample));
    setClarifications({});
    router.push("/extraction");
  }, [persistState, router, state]);

  const updatePolicyAmount = useCallback((key: "annualPremiumCents" | "deductibleCents", value: number) => {
    setExtraction((current) => current ? {
      ...current,
      [key]: Math.max(0, Math.round(value)),
      [key === "annualPremiumCents" ? "annualPremiumEdited" : "deductibleEdited"]: true,
    } : current);
  }, []);

  const updateTerm = useCallback((key: CoverageKey, patch: Partial<Omit<ExtractedTerm, "edited">>) => {
    setExtraction((current) => current ? {
      ...current,
      terms: {
        ...current.terms,
        [key]: { ...current.terms[key], ...patch, edited: true },
      },
    } : current);
  }, []);

  const setClarification = useCallback((key: ClarificationKey, value: string) => {
    setClarifications((current) => ({ ...current, [key]: value }));
    const coverageEffect: Partial<Record<ClarificationKey, CoverageKey>> = {
      financed: "gap",
      replacementTransport: "rentalReimbursement",
      roadsideReliance: "roadside",
    };
    const coverage = coverageEffect[key];
    if (coverage) {
      setExtraction((current) => current ? {
        ...current,
        terms: {
          ...current.terms,
          [coverage]: {
            ...current.terms[coverage],
            present: value === "yes",
            limitCents: value === "yes" ? current.terms[coverage].limitCents : null,
            deductibleCents: value === "yes" ? current.terms[coverage].deductibleCents : null,
            edited: true,
          },
        },
      } : current);
    }
  }, []);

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
      setNotice("That step needs earlier choices, so we brought you to the next required step.");
      router.replace(decision.redirectTo);
    }
  }, [hydrated, router, state]);

  const ranked = useMemo(() => state?.priorities ? rankPolicies(COMPARISON_OFFERS, state.priorities) : [], [state?.priorities]);

  const exportSession = useCallback(() => state ? exportUserState(state) : null, [state]);
  const importSession = useCallback((serialized: string) => {
    try {
      const imported = importUserState(serialized);
      persistState(imported);
      const sample = CURRENT_POLICY_SAMPLES.find((candidate) => candidate.id === imported.selectedCurrentSampleId);
      setExtraction(sample ? extractionFrom(sample) : null);
      setClarifications({});
      return { ok: true, message: "Session imported. Review the restored choices before continuing." };
    } catch {
      return { ok: false, message: "That file is not a valid Agent Bill sample-session export." };
    }
  }, [persistState]);

  const deleteSession = useCallback(() => {
    try {
      deleteUserState(window.sessionStorage);
      window.sessionStorage.removeItem(UI_STORAGE_KEY);
    } catch { /* Memory state still clears. */ }
    setState(null);
    setExtraction(null);
    setClarifications({});
    setNotice("This tab's sample session was deleted.");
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
