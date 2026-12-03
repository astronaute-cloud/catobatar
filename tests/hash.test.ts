import { describe, expect, it } from "vitest";
import { fnv1a, normalize, pick, unit } from "../src/hash";

describe("hash", () => {
  it("matches FNV-1a 32-bit reference vectors", () => {
    expect(fnv1a("")).toBe(0x811c9dc5);
    expect(fnv1a("a")).toBe(0xe40c292c);
    expect(fnv1a("foobar")).toBe(0xbf9cf968);
  });

  it("hashes UTF-8 bytes, not UTF-16 units", () => {
    expect(fnv1a("é")).not.toBe(fnv1a("e"));
    expect(fnv1a("é")).toBe(fnv1a("é".normalize("NFC")));
  });

  it("normalizes NFC + trim + lowercase", () => {
    expect(normalize("  Alice ")).toBe("alice");
    expect(normalize("É")).toBe("é");
  });

  it("unit() stays in [0, 1)", () => {
    for (let i = 0; i < 10000; i++) {
      const u = unit(fnv1a(String(i)));
      expect(u).toBeGreaterThanOrEqual(0);
      expect(u).toBeLessThan(1);
    }
  });

  it("pick() stays in bounds, 1 maps to the last index", () => {
    expect(pick(0, 4)).toBe(0);
    expect(pick(0.999, 4)).toBe(3);
    expect(pick(1, 4)).toBe(3);
    expect(pick(-1, 4)).toBe(0);
  });
});
