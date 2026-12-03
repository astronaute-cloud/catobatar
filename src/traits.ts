import { fnv1a, pick, unit } from "./hash";

/** Named variants per trait. Append-only within a major version (order = index). */
export const TRAIT_VARIANTS = {
  breed: ["european", "persian", "siamese", "maine-coon", "scottish-fold", "sphynx", "british", "bengal"],
  head: ["round", "wide", "mochi", "boxy", "slim"],
  ears: ["pointy", "small", "big", "tufted", "folded", "flop"],
  coat: ["white", "cream", "ginger", "gray", "black", "chocolate", "lilac", "golden", "skin", "seal-point", "blue-point"],
  pattern: ["plain", "tabby", "tuxedo", "calico", "colorpoint", "spots", "wrinkles"],
  eyes: ["dot", "happy", "shiny", "calm", "iris"],
  eyeColor: ["blue", "green", "amber", "copper", "odd"],
  mouth: ["omega", "open", "tiny", "tongue"],
  whiskers: ["none", "two", "three"],
  extra: ["none", "bow", "flower", "hearts", "sparkles", "bell"],
  bg: ["rose", "sky", "mint", "butter", "lavender", "peach", "aqua", "cloud"],
} as const;

export type TraitName = keyof typeof TRAIT_VARIANTS;
export type TraitVariant<T extends TraitName> = (typeof TRAIT_VARIANTS)[T][number];
export type Breed = TraitVariant<"breed">;

export const TRAIT_NAMES = Object.keys(TRAIT_VARIANTS) as TraitName[];

/** Number of variants per trait. */
export const TRAITS = Object.fromEntries(TRAIT_NAMES.map((t) => [t, TRAIT_VARIANTS[t].length])) as Record<TraitName, number>;

interface BreedSpec {
  head: TraitVariant<"head">;
  ears: TraitVariant<"ears">;
  coat: TraitVariant<"coat">[];
  pattern: TraitVariant<"pattern">[];
  eyeColor: TraitVariant<"eyeColor">[];
  whiskers?: TraitVariant<"whiskers">[];
  /** 0 none, 1 fluffy cheeks, 2 big ruff */
  fluff: 0 | 1 | 2;
}

/** What each breed looks like by default. Unpinned traits are drawn from these lists. */
export const BREEDS: Record<Breed, BreedSpec> = {
  european: {
    head: "round", ears: "pointy", fluff: 0,
    coat: ["white", "cream", "ginger", "gray", "black", "chocolate"],
    pattern: ["plain", "tabby", "tabby", "tuxedo", "calico"],
    eyeColor: ["green", "amber", "blue", "odd"],
  },
  persian: {
    head: "wide", ears: "small", fluff: 1,
    coat: ["white", "cream", "gray", "lilac", "ginger"],
    pattern: ["plain"],
    eyeColor: ["copper", "blue", "green"],
  },
  siamese: {
    head: "slim", ears: "big", fluff: 0,
    coat: ["seal-point", "blue-point"],
    pattern: ["colorpoint"],
    eyeColor: ["blue"],
  },
  "maine-coon": {
    head: "boxy", ears: "tufted", fluff: 2,
    coat: ["ginger", "chocolate", "gray", "cream"],
    pattern: ["tabby", "tabby", "plain", "tuxedo"],
    eyeColor: ["green", "amber", "copper"],
  },
  "scottish-fold": {
    head: "round", ears: "folded", fluff: 0,
    coat: ["gray", "cream", "white", "ginger", "lilac"],
    pattern: ["plain", "tabby"],
    eyeColor: ["amber", "copper", "blue"],
  },
  sphynx: {
    head: "slim", ears: "big", fluff: 0,
    coat: ["skin"],
    pattern: ["wrinkles"],
    eyeColor: ["green", "blue", "amber", "odd"],
    whiskers: ["none"],
  },
  british: {
    head: "mochi", ears: "small", fluff: 0,
    coat: ["gray", "lilac", "cream"],
    pattern: ["plain"],
    eyeColor: ["copper", "amber"],
  },
  bengal: {
    head: "round", ears: "pointy", fluff: 0,
    coat: ["golden"],
    pattern: ["spots"],
    eyeColor: ["green", "amber"],
  },
};

/** Resolved variant index for every trait. */
export type Traits = Record<TraitName, number>;
/** Pinned traits: a variant name (`{ breed: "persian" }`) or a position in [0, 1]. */
export type TraitPins = { [T in TraitName]?: number | TraitVariant<T> };

/**
 * Breed is drawn first; the other traits come from the breed's lists.
 * Each trait is salted with its own name, so adding a trait never shifts the others.
 */
export function resolveTraits(seed: string, pins: TraitPins = {}): Traits {
  const pinned = (t: TraitName): number => {
    const p = pins[t];
    if (typeof p === "string") return (TRAIT_VARIANTS[t] as readonly string[]).indexOf(p);
    return typeof p === "number" && p >= 0 && p <= 1 ? pick(p, TRAITS[t]) : -1;
  };
  const u = (t: TraitName) => unit(fnv1a(seed + "\u0000" + t));

  const out = {} as Traits;
  const b = pinned("breed");
  out.breed = b >= 0 ? b : pick(u("breed"), TRAITS.breed);
  const spec = BREEDS[TRAIT_VARIANTS.breed[out.breed]] as unknown as Record<string, string | string[] | undefined>;

  for (const t of TRAIT_NAMES) {
    if (t === "breed") continue;
    const p = pinned(t);
    const own = spec[t];
    const names = TRAIT_VARIANTS[t] as readonly string[];
    out[t] =
      p >= 0 ? p
      : typeof own === "string" ? names.indexOf(own)
      : own ? names.indexOf(own[pick(u(t), own.length)])
      : pick(u(t), TRAITS[t]);
  }
  return out;
}
