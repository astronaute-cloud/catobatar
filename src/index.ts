import { fnv1a, normalize as normalizeName } from "./hash";
import { BACKGROUNDS } from "./palette";
import { EXPRESSIONS, Expression, renderCat, Style, STYLES } from "./render";
import { BREEDS, Breed, resolveTraits, TraitName, TraitPins, Traits, TraitVariant, TRAITS, TRAIT_NAMES, TRAIT_VARIANTS } from "./traits";

export { BREEDS, EXPRESSIONS, STYLES, TRAITS, TRAIT_NAMES, TRAIT_VARIANTS, resolveTraits };
export type { Breed, Expression, Style, TraitName, TraitPins, Traits, TraitVariant };

export type Background = "none" | "circle" | "square" | "squircle";

export interface CatobatarOptions {
  /** Emits width/height. Omit to let CSS size the SVG. */
  size?: number;
  /** Backdrop shape. Default "none" (transparent). */
  background?: Background;
  /** Backdrop colour. Default: a pastel picked from the name. */
  backgroundColor?: string;
  /** Pin traits by variant name (`{ breed: "persian", head: "boxy" }`) or position in [0, 1]; the rest still comes from the name. */
  traits?: TraitPins;
  /** NFC + trim + lowercase before hashing. Default true. */
  normalize?: boolean;
  /** Adds a <title> for accessibility. */
  title?: string;
  /** Default "idle". */
  expression?: Expression;
  /** Drawing style: "kawaii" (default), "sticker" or "minimal". */
  style?: Style;
  /** Blink + ear twitch. Default: no animation. */
  animate?: "hover" | "always";
  /**
   * Where the cat looks, `[x, y]` with each axis in [-1, 1] (`[1, 0]` = right, `[0, 1]` = down).
   * The eyes sit in `<g class="cb-g">` and nose + mouth in `<g class="cb-f">`, so a page can also
   * move them live with a CSS transform (1px = 1 unit of the 100×100 viewBox).
   */
  look?: [number, number];
}

const BACKDROPS: Record<Exclude<Background, "none">, string> = {
  circle: '<circle cx="50" cy="50" r="50"',
  square: '<rect width="100" height="100"',
  squircle: '<path d="M50 0C88 0 100 12 100 50S88 100 50 100 0 88 0 50 12 0 50 0Z"',
};

const escapeXml = (s: string) =>
  s.replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]!);

function animationCss(mode: "hover" | "always"): string {
  const on = mode === "hover" ? "svg:hover " : "";
  const [blink, twitch] = mode === "hover" ? [1.4, 1.6] : [4, 3.2];
  return (
    `<style>${on}.cb-e{transform-box:fill-box;transform-origin:center;animation:cb-b ${blink}s infinite}` +
    `${on}.cb-r{transform-box:fill-box;transform-origin:50% 100%;animation:cb-t ${twitch}s infinite}` +
    `@keyframes cb-b{0%,88%,100%{transform:none}93%{transform:scaleY(.1)}}` +
    `@keyframes cb-t{0%,80%,100%{transform:none}86%{transform:rotate(-10deg)}92%{transform:rotate(5deg)}}` +
    `@media(prefers-reduced-motion:reduce){.cb-e,.cb-r{animation:none}}</style>`
  );
}

const seedOf = (name: string, normalize?: boolean) => {
  const raw = String(name ?? "");
  return normalize === false ? raw : normalizeName(raw);
};

/** The named variants `name` resolves to, e.g. `{ breed: "persian", coat: "cream", … }`. */
export function describe(
  name: string,
  options: Pick<CatobatarOptions, "traits" | "normalize"> = {},
): { [T in TraitName]: TraitVariant<T> } {
  const t = resolveTraits(seedOf(name, options.normalize), options.traits);
  return Object.fromEntries(TRAIT_NAMES.map((k) => [k, TRAIT_VARIANTS[k][t[k]]])) as {
    [T in TraitName]: TraitVariant<T>;
  };
}

/** Deterministic cute cat-head avatar for `name`, as an SVG string. */
export function catobatar(name: string, options: CatobatarOptions = {}): string {
  const seed = seedOf(name, options.normalize);
  const traits = resolveTraits(seed, options.traits);
  const expression: Expression = EXPRESSIONS.includes(options.expression as Expression)
    ? (options.expression as Expression)
    : "idle";

  const size = options.size && options.size > 0 ? ` width="${options.size}" height="${options.size}"` : "";
  const title = options.title ? `<title>${escapeXml(options.title)}</title>` : "";
  const bgShape = options.background && options.background !== "none" ? BACKDROPS[options.background] : "";
  const bg = bgShape
    ? `${bgShape} fill="${escapeXml(options.backgroundColor ?? BACKGROUNDS[traits.bg])}"/>`
    : "";
  const anim = options.animate === "hover" || options.animate === "always" ? animationCss(options.animate) : "";
  const style: Style = STYLES.includes(options.style as Style) ? (options.style as Style) : "kawaii";
  // ids depend on the resolved look, so two different cats on one page never share a gradient
  const id = "cb" + fnv1a(style + TRAIT_NAMES.map((k) => traits[k]).join()).toString(36);

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"${size}${title ? ' role="img"' : ' aria-hidden="true"'}>` +
    title +
    anim +
    bg +
    renderCat({ traits, expression, style, id, look: options.look }) +
    `</svg>`
  );
}

/** Same as catobatar(), as a data: URI for <img src> or CSS backgrounds. */
export function catobatarUri(name: string, options?: CatobatarOptions): string {
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(catobatar(name, options));
}
