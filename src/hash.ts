const encoder = new TextEncoder();

/** NFC + trim + lowercase, so "Alice " and "alice" give the same cat. */
export function normalize(input: string): string {
  return input.normalize("NFC").trim().toLowerCase();
}

/** FNV-1a 32-bit over the UTF-8 bytes of `input`. */
export function fnv1a(input: string): number {
  let h = 0x811c9dc5;
  for (const byte of encoder.encode(input)) {
    h ^= byte;
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** One mulberry32 step: spreads a 32-bit seed to a float in [0, 1). */
export function unit(seed: number): number {
  let t = (seed + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** Maps a position in [0, 1] to an index in [0, n). 1 maps to the last index. */
export function pick(u: number, n: number): number {
  return Math.min(n - 1, Math.max(0, Math.floor(u * n)));
}
