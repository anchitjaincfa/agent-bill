import { describe, expect, it } from "vitest";
import {
  canonicalJson,
  fnv1a32,
  formatAnnualPremium,
  formatCents,
  formatPercentage,
} from "../../lib";

describe("format and hash utilities", () => {
  it("formats bounded display values and rejects invalid currency", () => {
    expect(formatCents(12345)).toBe("$123.45");
    expect(formatAnnualPremium(120000)).toBe("$1,200 / year");
    expect(formatPercentage(2 / 3 * 100, 1)).toBe("66.7%");
    expect(() => formatCents(-1)).toThrow();
    expect(() => formatCents(1.5)).toThrow();
  });

  it("canonicalizes recursively by code unit while preserving array order", () => {
    expect(
      canonicalJson({ z: 1, a: { y: 2, b: 3 }, list: [2, 1] })
    ).toBe('{"a":{"b":3,"y":2},"list":[2,1],"z":1}');
  });

  it("hashes UTF-8 input deterministically", () => {
    expect(fnv1a32("hello")).toBe("4f9f2cab");
    expect(fnv1a32("sample \u2603")).toBe(fnv1a32("sample \u2603"));
    expect(fnv1a32("sample \u2603")).not.toBe(fnv1a32("sample"));
  });
});
