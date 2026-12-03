import { describe, expect, it } from "vitest";
import { catobatar, catobatarUri, describe as describeCat, EXPRESSIONS, resolveTraits, TRAITS, TRAIT_NAMES, TRAIT_VARIANTS } from "../src/index";
import { COATS, contrast } from "../src/palette";
import { STYLES } from "../src/render";
import { assertWellFormed } from "./xml";

const names = Array.from({ length: 1000 }, (_, i) => `user-${i}@example.com`);

describe("catobatar", () => {
  it("returns a 100x100 SVG, identical across calls", () => {
    const a = catobatar("alice");
    expect(a.startsWith('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"')).toBe(true);
    expect(catobatar("alice")).toBe(a);
  });

  it("normalizes the name by default", () => {
    expect(catobatar("Alice ")).toBe(catobatar("alice"));
    expect(catobatar("Alice ", { normalize: false })).not.toBe(catobatar("alice", { normalize: false }));
  });

  it("produces well-formed, small SVG for every name", () => {
    for (const n of [...names.slice(0, 300), "", "🐱", "Zoë", "名前", "<script>&\""]) {
      const svg = catobatar(n);
      assertWellFormed(svg);
      expect(svg.length).toBeLessThan(6144);
    }
  });

  it("supports every expression, background and animation mode", () => {
    for (const expression of EXPRESSIONS)
      for (const background of ["none", "circle", "square", "squircle"] as const)
        for (const animate of [undefined, "hover", "always"] as const)
          for (const n of names.slice(0, 20)) {
            const svg = catobatar(n, { expression, background, animate, size: 64, title: "Chat <de> Alice" });
            assertWellFormed(svg);
            expect(svg.length).toBeLessThan(6144);
          }
  });

  it("every variant of every trait renders", () => {
    for (const t of TRAIT_NAMES)
      for (let i = 0; i < TRAITS[t]; i++) {
        const pos = (i + 0.5) / TRAITS[t];
        for (const expression of EXPRESSIONS) assertWellFormed(catobatar("x", { traits: { [t]: pos }, expression }));
      }
  });

  it("escapes the title and background colour", () => {
    const svg = catobatar("a", { title: '<b>"x"&</b>', background: "circle", backgroundColor: '"/><script>' });
    expect(svg).toContain("<title>&lt;b&gt;&quot;x&quot;&amp;&lt;/b&gt;</title>");
    expect(svg).not.toContain("<script>");
  });

  it("pins traits without moving the others", () => {
    const free = resolveTraits("alice");
    const pinned = resolveTraits("alice", { coat: 0 });
    expect(pinned.coat).toBe(0);
    expect({ ...pinned, coat: free.coat }).toEqual(free);
    expect(resolveTraits("alice", { coat: 1 }).coat).toBe(TRAITS.coat - 1);
  });

  it("pins traits by variant name", () => {
    expect(resolveTraits("alice", { head: "boxy", coat: "black" })).toMatchObject({ head: 3, coat: 4 });
    expect(catobatar("alice", { traits: { head: "boxy" } })).toBe(catobatar("alice", { traits: { head: 0.7 } }));
    // unknown names fall back to the hash
    expect(resolveTraits("alice", { head: "nope" as never })).toEqual(resolveTraits("alice"));
  });

  it("describe() names every variant and normalizes like catobatar()", () => {
    const d = describeCat("Alice ");
    expect(d).toEqual(describeCat("alice"));
    for (const t of TRAIT_NAMES) expect(TRAIT_VARIANTS[t]).toContain(d[t]);
    expect(describeCat("alice", { traits: { head: "boxy" } }).head).toBe("boxy");
  });

  it("ignores out-of-range pins", () => {
    expect(resolveTraits("alice", { coat: 7 })).toEqual(resolveTraits("alice"));
  });

  it("emits a data URI", () => {
    expect(catobatarUri("alice")).toMatch(/^data:image\/svg\+xml;charset=utf-8,%3Csvg/);
  });

  it("is varied: every variant appears and >= 95% of 1000 cats are unique", () => {
    const seen = Object.fromEntries(TRAIT_NAMES.map((t) => [t, new Set<number>()]));
    const combos = new Set<string>();
    for (const n of names) {
      const t = resolveTraits(n);
      for (const k of TRAIT_NAMES) seen[k].add(t[k]);
      combos.add(JSON.stringify(t));
    }
    // head and ears come from the breed; "flop" is only reachable by pinning
    for (const k of TRAIT_NAMES.filter((t) => t !== "ears")) expect(seen[k].size, k).toBe(TRAITS[k]);
    expect(seen.ears.size).toBe(TRAITS.ears - 1);
    expect(combos.size).toBeGreaterThanOrEqual(950);
  });
});

describe("palette contrast", () => {
  COATS.forEach((c, i) =>
    it(`${TRAIT_VARIANTS.coat[i]}: eyes/mouth ink >= 4.5:1 against the coat`, () => {
      expect(contrast(c.ink, c.base)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(c.ink, c.hi)).toBeGreaterThanOrEqual(4.5);
    }),
  );
  it("one coat per coat variant", () => expect(COATS.length).toBe(TRAITS.coat));
});

describe("breeds and styles", () => {
  it("every breed/style/expression renders well-formed", () => {
    for (const breed of TRAIT_VARIANTS.breed)
      for (const style of STYLES)
        for (const expression of EXPRESSIONS)
          assertWellFormed(catobatar("x", { traits: { breed }, style, expression, background: "circle", animate: "hover" }));
  });

  it("breeds keep their signature looks", () => {
    for (let i = 0; i < 50; i++) {
      expect(describeCat(`s${i}`, { traits: { breed: "siamese" } })).toMatchObject({ pattern: "colorpoint", eyeColor: "blue", ears: "big" });
      expect(describeCat(`f${i}`, { traits: { breed: "scottish-fold" } }).ears).toBe("folded");
      expect(describeCat(`x${i}`, { traits: { breed: "sphynx" } })).toMatchObject({ coat: "skin", whiskers: "none" });
    }
  });

  it("pinned traits override the breed", () => {
    expect(describeCat("a", { traits: { breed: "siamese", ears: "folded", coat: "black" } })).toMatchObject({ ears: "folded", coat: "black" });
  });

  it("two different looks never share gradient ids", () => {
    const id = (svg: string) => svg.match(/id="(cb[a-z0-9]+)c"/)![1];
    expect(id(catobatar("a"))).not.toBe(id(catobatar("a", { traits: { coat: "black" } })));
    expect(id(catobatar("a"))).not.toBe(id(catobatar("a", { style: "sticker" })));
  });
});

describe("look (gaze)", () => {
  it("moves eyes more than nose and mouth, and is a no-op when centred", () => {
    const base = catobatar("léa");
    expect(catobatar("léa", { look: [0, 0] })).toBe(base);
    const svg = catobatar("léa", { look: [1, -1] });
    assertWellFormed(svg);
    expect(svg).toContain('<g class="cb-g" transform="translate(3.2 -2.6)">');
    expect(svg).toContain('<g class="cb-f" transform="translate(1.5 -1.1)">');
  });
  it("clamps to [-1, 1] and ignores garbage", () => {
    expect(catobatar("léa", { look: [5, -9] })).toBe(catobatar("léa", { look: [1, -1] }));
    expect(catobatar("léa", { look: [NaN, NaN] as [number, number] })).toBe(catobatar("léa"));
  });
  it("hide covers the eyes with two paws", () => {
    const svg = catobatar("léa", { expression: "hide" });
    assertWellFormed(svg);
    expect(svg).not.toBe(catobatar("léa", { expression: "sleepy" }));
  });
});
