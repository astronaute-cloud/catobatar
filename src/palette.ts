export interface Coat {
  /** main fur colour */
  base: string;
  /** lighter top of the gradient (volume) */
  hi: string;
  /** stripes, spots, colorpoint mask, bottom shading */
  shade: string;
  /** soft outline */
  line: string;
  /** eyes, mouth, brows: dark on light coats, light on dark ones */
  ink: string;
  /** nose + inner ears */
  nose: string;
}

const coat = (base: string, hi: string, shade: string, line: string, ink: string, nose: string): Coat => ({
  base, hi, shade, line, ink, nose,
});

/** Same order as TRAIT_VARIANTS.coat. Pastel, kawaii-friendly. */
export const COATS: Coat[] = [
  coat("#fffaf7", "#ffffff", "#efdcd5", "#dcc0b6", "#4a3535", "#f4a3b0"), // white
  coat("#fbe6cc", "#fff4e6", "#efc99c", "#d8b088", "#4a3226", "#ef93a0"), // cream
  coat("#ffcfa8", "#ffe6d1", "#f3a676", "#e09b6f", "#4a2a1c", "#ec8395"), // ginger
  coat("#dfe2ea", "#f3f4f8", "#b8bfcd", "#a8afbf", "#343845", "#ee9aaa"), // gray
  coat("#5b5568", "#6c6580", "#45404f", "#3d3847", "#fff1e8", "#f2a3b3"), // black
  coat("#caa086", "#dfbea8", "#a97b61", "#956852", "#3b2219", "#f3a7b2"), // chocolate
  coat("#e8def3", "#f7f2fc", "#cbbce2", "#b6a7ce", "#3e3050", "#ef9cb0"), // lilac
  coat("#f8d9a2", "#fdecc9", "#c98d4a", "#d3a56a", "#4a2f17", "#e98d86"), // golden
  coat("#f6d6cc", "#fde9e2", "#e2aea0", "#d7a597", "#4d2f2c", "#ef8f9c"), // skin
  coat("#fbf1e5", "#fffaf3", "#9b7b6c", "#d3b9a6", "#3d2a24", "#b9817a"), // seal-point
  coat("#f4f3f8", "#ffffff", "#a9b0c3", "#c4c5d3", "#343845", "#d89aa8"), // blue-point
];

/** Same order as TRAIT_VARIANTS.eyeColor (index 4 = odd eyes: blue + amber). */
export const EYE_COLORS = ["#8ec5f0", "#9ad48a", "#f5c25b", "#e9a05c"];

export const BACKGROUNDS = ["#ffe3ec", "#e3f2ff", "#e8f8e6", "#fff3d6", "#efe6ff", "#ffe8d9", "#dff7f4", "#f4f1f7"];

/** [fill, stroke] for bows, flowers, collars. */
export const ACCENTS: [string, string][] = [
  ["#ff9fb7", "#e0708e"], ["#a9c8ff", "#6f95d8"], ["#ffd27a", "#d9a23c"], ["#c7a8ff", "#9677d8"],
  ["#9fe0c3", "#5fb592"], ["#ffb48f", "#e0805a"], ["#ff8fab", "#d9607f"], ["#b7d7ff", "#7aa3dd"],
];

export const PUPIL = "#2a1f24";
export const BLUSH = "#ff8fa6";
export const MOUTH = "#d9576f";

/** WCAG relative luminance of a #rrggbb colour. */
export function luminance(hex: string): number {
  const c = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
