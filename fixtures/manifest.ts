import type { JsonValue } from "../lib/hash";
import { hashCanonicalJson } from "../lib/hash";
import { CARRIERS } from "./carriers";
import {
  COMPARISON_OFFERS,
  CURRENT_POLICY_SAMPLES,
} from "./policies";

export interface FixtureManifest {
  fixtureSet: "sample-auto-v1";
  hashAlgorithm: "fnv1a32-canonical-json";
  carrierCount: number;
  currentPolicySampleCount: number;
  comparisonOfferCount: number;
  carriersHash: string;
  currentPoliciesHash: string;
  comparisonOffersHash: string;
  combinedHash: string;
}

function asJsonValue(value: unknown): JsonValue {
  return JSON.parse(JSON.stringify(value)) as JsonValue;
}

export function buildFixtureManifest(): FixtureManifest {
  return {
    fixtureSet: "sample-auto-v1",
    hashAlgorithm: "fnv1a32-canonical-json",
    carrierCount: CARRIERS.length,
    currentPolicySampleCount: CURRENT_POLICY_SAMPLES.length,
    comparisonOfferCount: COMPARISON_OFFERS.length,
    carriersHash: hashCanonicalJson(asJsonValue(CARRIERS)),
    currentPoliciesHash: hashCanonicalJson(asJsonValue(CURRENT_POLICY_SAMPLES)),
    comparisonOffersHash: hashCanonicalJson(asJsonValue(COMPARISON_OFFERS)),
    combinedHash: hashCanonicalJson(
      asJsonValue({
        carriers: CARRIERS,
        currentPolicies: CURRENT_POLICY_SAMPLES,
        comparisonOffers: COMPARISON_OFFERS,
      })
    ),
  };
}

export const PINNED_FIXTURE_MANIFEST: FixtureManifest = Object.freeze({
  fixtureSet: "sample-auto-v1",
  hashAlgorithm: "fnv1a32-canonical-json",
  carrierCount: 8,
  currentPolicySampleCount: 5,
  comparisonOfferCount: 8,
  carriersHash: "3b2cb1d0",
  currentPoliciesHash: "9d7769e4",
  comparisonOffersHash: "66aa8bc5",
  combinedHash: "c1be6133",
});

export const FIXTURE_MANIFEST = Object.freeze(buildFixtureManifest());

export function verifyFixtureManifest(
  expected: FixtureManifest = PINNED_FIXTURE_MANIFEST
): boolean {
  return JSON.stringify(buildFixtureManifest()) === JSON.stringify(expected);
}
