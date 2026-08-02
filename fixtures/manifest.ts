import type { JsonValue } from "../lib/hash";
import { hashCanonicalJson } from "../lib/hash";
import { CARRIERS } from "./carriers";
import { SAMPLE_POLICIES } from "./policies";

export interface FixtureManifest {
  fixtureSet: "sample-auto-v1";
  hashAlgorithm: "fnv1a32-canonical-json";
  carrierCount: number;
  policyCount: number;
  carriersHash: string;
  policiesHash: string;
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
    policyCount: SAMPLE_POLICIES.length,
    carriersHash: hashCanonicalJson(asJsonValue(CARRIERS)),
    policiesHash: hashCanonicalJson(asJsonValue(SAMPLE_POLICIES)),
    combinedHash: hashCanonicalJson(
      asJsonValue({ carriers: CARRIERS, policies: SAMPLE_POLICIES })
    ),
  };
}

export const FIXTURE_MANIFEST = Object.freeze(buildFixtureManifest());

export function verifyFixtureManifest(
  expected: FixtureManifest = FIXTURE_MANIFEST
): boolean {
  const actual = buildFixtureManifest();
  return (
    actual.fixtureSet === expected.fixtureSet &&
    actual.hashAlgorithm === expected.hashAlgorithm &&
    actual.carrierCount === expected.carrierCount &&
    actual.policyCount === expected.policyCount &&
    actual.carriersHash === expected.carriersHash &&
    actual.policiesHash === expected.policiesHash &&
    actual.combinedHash === expected.combinedHash
  );
}
