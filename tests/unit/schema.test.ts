import { describe, expect, it } from "vitest";
import { CARRIERS, SAMPLE_POLICIES } from "../../fixtures";
import {
  CarrierSchema,
  PolicySchema,
  RankingPreferencesSchema,
} from "../../lib/schema";

describe("strict domain schemas", () => {
  it("accepts every deterministic fixture", () => {
    expect(CarrierSchema.array().parse(CARRIERS)).toHaveLength(8);
    expect(PolicySchema.array().parse(SAMPLE_POLICIES)).toHaveLength(5);
  });

  it("rejects unknown policy fields", () => {
    expect(() =>
      PolicySchema.parse({ ...SAMPLE_POLICIES[0], unexpected: true })
    ).toThrow();
  });

  it("rejects a carrier name that is not explicitly fictional and sample-only", () => {
    expect(() =>
      CarrierSchema.parse({
        ...CARRIERS[0],
        displayName: "Harbor Mutual",
      })
    ).toThrow();
  });

  it("rejects duplicate must-have coverage selections", () => {
    expect(() =>
      RankingPreferencesSchema.parse({
        mustHaveCoverages: ["roadside", "roadside"],
        preferredServiceModel: null,
        preferredRepairModel: null,
        weights: {
          annualPremium: 0,
          deductible: 0,
          mustHaveMatch: 0,
          serviceModelMatch: 0,
          repairModelMatch: 0,
        },
      })
    ).toThrow();
  });

  it("accepts only ordinal priority weights", () => {
    const result = RankingPreferencesSchema.safeParse({
      mustHaveCoverages: [],
      preferredServiceModel: null,
      preferredRepairModel: null,
      weights: {
        annualPremium: 2,
        deductible: 0,
        mustHaveMatch: 0,
        serviceModelMatch: 0,
        repairModelMatch: 0,
      },
    });
    expect(result.success).toBe(false);
  });
});
