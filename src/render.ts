import { ACCENTS, BLUSH, COATS, EYE_COLORS, MOUTH, PUPIL } from "./palette";
import { BREEDS, TRAIT_VARIANTS, Traits, TraitVariant } from "./traits";

export const EXPRESSIONS = [
  "idle", "happy", "sleepy", "surprised", "mad", "sad", "love", "wink",
  "excited", "dizzy", "crying", "cool", "shy", "smug", "kiss", "confused", "scared", "yummy", "hide",
] as const;
export type Expression = (typeof EXPRESSIONS)[number];

/** kawaii: soft volume + thin warm outline · sticker: die-cut white border · minimal: flat, no outline */
export const STYLES = ["kawaii", "sticker", "minimal"] as const;
export type Style = (typeof STYLES)[number];

type Pt = [number, number];
type EyeKind = TraitVariant<"eyes"> | "big" | "heart" | "star" | "spiral" | "half" | "aside" | "scared";
type MouthKind = TraitVariant<"mouth"> | "o" | "frown" | "wavy" | "smirk" | "kiss" | "lick" | "wail";

/** [left eye, right eye, mouth, brows, marks (space-separated)]; null = use the trait */
type Face = [EyeKind | null, EyeKind | null, MouthKind | null, "" | "mad" | "sad" | "raise", string];

const FACES: Record<Expression, Face> = {
  idle: [null, null, null, "", ""],
  happy: ["happy", "happy", "open", "", ""],
  sleepy: ["calm", "calm", "tiny", "", "zzz"],
  surprised: ["big", "big", "o", "", ""],
  mad: ["dot", "dot", "frown", "mad", ""],
  sad: ["shiny", "shiny", "frown", "sad", "tear"],
  love: ["heart", "heart", "omega", "", "hearts"],
  wink: [null, "happy", "tongue", "", ""],
  excited: ["star", "star", "open", "", "sparkle"],
  dizzy: ["spiral", "spiral", "wavy", "", ""],
  crying: ["calm", "calm", "wail", "sad", "tears"],
  cool: [null, null, "smirk", "", "glasses"],
  shy: ["aside", "aside", "tiny", "", "blushy"],
  smug: ["half", "half", "smirk", "", ""],
  kiss: ["happy", "happy", "kiss", "", "kissheart blushy"],
  confused: ["dot", "dot", "wavy", "raise", "question"],
  scared: ["scared", "scared", "wavy", "sad", "sweat"],
  yummy: ["happy", "happy", "lick", "", ""],
  hide: ["calm", "calm", "tiny", "", "blushy paws"],
};

/** [rx, ry, top curve, bottom curve] — head centre is (50, 60). */
const HEADS: Record<TraitVariant<"head">, number[]> = {
  round: [33, 28, 0.6, 0.8],
  wide: [37, 27, 0.62, 0.86],
  mochi: [37, 26, 0.72, 0.92],
  boxy: [34, 27, 0.92, 0.95],
  slim: [31, 28.5, 0.56, 0.72],
};

const CY = 60;
const MIRROR = 'transform="matrix(-1 0 0 1 100 0)"';

const n = (v: number) => Math.round(v * 10) / 10;
const p = (a: Pt) => n(a[0]) + " " + n(a[1]);
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const line = (color: string, width: number, extra = "") =>
  `fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${extra}`;
const heart = (x: number, y: number, s: number, fill: string) =>
  `<path d="M${n(x)} ${n(y + 3 * s)}C${n(x - 5.5 * s)} ${n(y - 0.5 * s)} ${n(x - 3 * s)} ${n(y - 5 * s)} ${n(x)} ${n(y - 2 * s)}C${n(x + 3 * s)} ${n(y - 5 * s)} ${n(x + 5.5 * s)} ${n(y - 0.5 * s)} ${n(x)} ${n(y + 3 * s)}Z" fill="${fill}"/>`;
const star = (x: number, y: number, r: number, fill: string) =>
  `<path d="M${n(x)} ${n(y - r)}Q${n(x)} ${n(y)} ${n(x + r)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y + r)}Q${n(x)} ${n(y)} ${n(x - r)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y - r)}Z" fill="${fill}"/>`;

export interface RenderInput {
  traits: Traits;
  expression: Expression;
  style: Style;
  /** prefix for gradient/clip ids, unique per rendered look */
  id: string;
  /** gaze direction, each axis in [-1, 1] */
  look?: [number, number];
}

/** Returns the SVG body (everything inside <svg>), background excluded. */
export function renderCat({ traits: t, expression, style, id, look }: RenderInput): string {
  const v = <K extends keyof Traits>(k: K) => TRAIT_VARIANTS[k][t[k]] as string;
  const c = COATS[t.coat];
  const breed = BREEDS[v("breed") as keyof typeof BREEDS];
  const pattern = v("pattern");
  const face = FACES[expression];
  const minimal = style === "minimal";
  const soft = !minimal; // gradients + shading
  const dark = c.ink.startsWith("#f"); // light ink ⇒ dark coat

  const [rx, ry, kt, kb] = HEADS[v("head") as TraitVariant<"head">];
  const top = CY - ry;
  const fill = soft ? `url(#${id}h)` : c.base;
  const outline = minimal ? "" : ` stroke="${c.line}" stroke-width="${style === "sticker" ? 2.2 : 1.4}" stroke-linejoin="round"`;

  // ---------- head ----------
  const head =
    `M${50 - rx} ${CY}C${50 - rx} ${n(CY - ry * kt)} ${n(50 - rx * kt)} ${top} 50 ${top}` +
    `C${n(50 + rx * kt)} ${top} ${50 + rx} ${n(CY - ry * kt)} ${50 + rx} ${CY}` +
    `C${50 + rx} ${n(CY + ry * kb)} ${n(50 + rx * kb)} ${CY + ry} 50 ${CY + ry}` +
    `C${n(50 - rx * kb)} ${CY + ry} ${50 - rx} ${n(CY + ry * kb)} ${50 - rx} ${CY}Z`;

  // ---------- fluff (scalloped cheeks / ruff), drawn behind the head ----------
  const fluffAngles = breed.fluff === 1 ? [-6, 12, 30, 48, 132, 150, 168, 186] : breed.fluff === 2 ? [14, 36, 58, 122, 144, 166] : [];
  const fluffD = fluffAngles
    .map((a) => {
      const r = breed.fluff === 2 ? 6.5 : 4.6;
      const x = 50 + rx * 0.97 * Math.cos((a * Math.PI) / 180);
      const y = CY + ry * 0.97 * Math.sin((a * Math.PI) / 180);
      return `M${n(x - r)} ${n(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
    })
    .join("");

  // ---------- ears (left one, mirrored for the right) ----------
  const ears = v("ears");
  const k: Record<string, number[]> = {
    // [tip x factor, tip rise, outer base x, outer base y, inner base x, inner base y, rounding]
    pointy: [0.74, 12, 0.9, 0.42, 0.3, 0.95, 0.3],
    tufted: [0.74, 13, 0.9, 0.42, 0.3, 0.95, 0.26],
    folded: [0.7, 10, 0.9, 0.42, 0.3, 0.95, 0.3],
    flop: [0.74, 12, 0.9, 0.42, 0.3, 0.95, 0.3],
    small: [0.8, 6, 0.95, 0.3, 0.48, 0.86, 0.36],
    big: [0.86, 19, 0.98, 0.3, 0.2, 0.97, 0.22],
  };
  const [tf, rise, ox, oy, ix, iy, rnd] = k[ears];
  const b1: Pt = [50 - rx * ox, CY - ry * oy];
  const b2: Pt = [50 - rx * ix, CY - ry * iy];
  const tip: Pt = [50 - rx * tf, top - rise];
  const earD = (a: Pt, tp: Pt, b: Pt) => `M${p(a)}L${p(lerp(a, tp, 1 - rnd))}Q${p(tp)} ${p(lerp(tp, b, rnd))}L${p(b)}Z`;
  let outer = earD(b1, tip, b2);
  const mid: Pt = [(b1[0] + b2[0] + tip[0]) / 3, (b1[1] + b2[1] + tip[1]) / 3];
  const inner = earD(lerp(mid, b1, 0.5), lerp(mid, tip, 0.62), lerp(mid, b2, 0.5));
  let flap = "";
  if (ears === "folded") {
    const f1 = lerp(b1, tip, 0.6);
    const f2 = lerp(tip, b2, 0.4);
    const fm = lerp(f1, f2, 0.5);
    outer = `M${p(b1)}L${p(f1)}Q${p([fm[0], fm[1] - 3])} ${p(f2)}L${p(b2)}Z`;
    flap = `<path d="M${p(f1)}Q${p([fm[0], fm[1] - 3])} ${p(f2)}Q${p([fm[0] + 3, fm[1] + 4])} ${p([fm[0] + 1, fm[1] + 7])}Q${p([fm[0] - 3, fm[1] + 3])} ${p(f1)}Z" fill="${c.shade}"${outline}/>`;
  }
  // lynx tuft: a small soft flame continuing the ear tip
  const tuft =
    ears === "tufted"
      ? `<path d="M${p([tip[0] - 1.8, tip[1] + 2])}Q${p([tip[0] - 1.4, tip[1] - 3])} ${p([tip[0] + 0.4, tip[1] - 6])}Q${p([tip[0] + 0.6, tip[1] - 2])} ${p([tip[0] + 2, tip[1] + 1.6])}Z" fill="${c.shade}"/>`
      : "";
  const earFill = pattern === "colorpoint" ? c.shade : fill;
  const ear = `<path d="${outer}" fill="${earFill}"${outline}/><path d="${inner}" fill="${c.nose}" opacity="${pattern === "colorpoint" ? 0.35 : 0.6}"/>${flap}${tuft}`;
  const rightRot = ears === "flop" ? ` transform="rotate(-26 ${p(lerp(b1, b2, 0.5))})"` : "";
  const earsSvg = `<g>${ear}</g><g class="cb-r"><g ${MIRROR}><g${rightRot}>${ear}</g></g></g>`;

  // ---------- sticker border: the silhouette, fat and white, behind everything ----------
  let border = "";
  if (style === "sticker") {
    const body = `<path d="${head}${fluffD}"/><path d="${outer}"/><g ${MIRROR}><g${rightRot}><path d="${outer}"/></g></g>`;
    border =
      `<g transform="translate(0 1.8)" fill="#000" stroke="#000" stroke-width="9" stroke-linejoin="round" opacity=".12">${body}</g>` +
      `<g fill="#fff" stroke="#fff" stroke-width="9" stroke-linejoin="round">${body}</g>`;
  }

  // ---------- face anchors ----------
  const ex = rx * 0.43;
  const ey = CY + 2.5;
  const ny = ey + 3.2;
  const my = ny + 2;

  // ---------- coat pattern (clipped to the head) ----------
  let pat = "";
  switch (pattern) {
    case "tabby":
      pat =
        `<path d="M45.5 ${top + 1.5}L46.6 ${top + 7}M50 ${top + 0.5}V${top + 8.5}M54.5 ${top + 1.5}L53.4 ${top + 7}` +
        `M${50 - rx} ${CY}l6 .8M${50 - rx} ${CY + 4.5}l5 -.2M${50 + rx} ${CY}l-6 .8M${50 + rx} ${CY + 4.5}l-5 -.2" ${line(c.shade, 2.2)}/>`;
      break;
    case "tuxedo":
      pat =
        `<ellipse cx="50" cy="${n(CY + ry * 0.66)}" rx="${n(rx * 0.5)}" ry="${n(ry * 0.6)}" fill="#fffaf6"/>` +
        `<path d="M50 ${top + 6}C53 ${CY - 4} 55 ${CY + 4} 50 ${CY + 8}C45 ${CY + 4} 47 ${CY - 4} 50 ${top + 6}Z" fill="#fffaf6"/>`;
      break;
    case "calico":
      pat =
        `<circle cx="${n(50 - rx * 0.72)}" cy="${n(CY - ry * 0.7)}" r="${n(rx * 0.5)}" fill="#f7b98d"/>` +
        `<circle cx="${n(50 + rx * 0.8)}" cy="${n(CY - ry * 0.3)}" r="${n(rx * 0.4)}" fill="${dark ? "#fffaf6" : "#6b6475"}"/>`;
      break;
    case "colorpoint":
      pat = `<ellipse cx="50" cy="${n(ny + 2)}" rx="${n(rx * 0.42)}" ry="${n(ry * 0.38)}" fill="${c.shade}" opacity=".55"/>`;
      break;
    case "spots":
      pat = [[-0.52, -0.5], [0.5, -0.55], [-0.78, 0.02], [0.78, 0.05], [0, -0.78], [-0.28, -0.82], [0.28, -0.8], [-0.62, 0.42], [0.62, 0.42]]
        .map(([dx, dy], i) => `<ellipse cx="${n(50 + dx * rx)}" cy="${n(CY + dy * ry)}" rx="${i % 2 ? 2.4 : 2.9}" ry="2" fill="${c.shade}" opacity=".75"/>`)
        .join("");
      break;
    case "wrinkles":
      pat = `<path d="M44 ${top + 5.5}Q50 ${top + 3.5} 56 ${top + 5.5}M45.5 ${top + 9}Q50 ${top + 7.5} 54.5 ${top + 9}" ${line(c.shade, 1.2)}/>`;
      break;
  }
  const shading = soft ? `<rect x="${50 - rx}" y="${top}" width="${2 * rx}" height="${2 * ry}" fill="url(#${id}s)"/>` : "";
  const clipped = pat || shading ? `<g clip-path="url(#${id}c)">${pat}${shading}</g>` : "";

  // ---------- defs ----------
  const defs =
    `<defs><clipPath id="${id}c"><path d="${head}"/></clipPath>` +
    (soft
      ? `<radialGradient id="${id}h" cx=".38" cy=".28" r=".85"><stop offset="0" stop-color="${c.hi}"/><stop offset="1" stop-color="${c.base}"/></radialGradient>` +
        `<linearGradient id="${id}s" x2="0" y2="1"><stop offset=".5" stop-color="${c.shade}" stop-opacity="0"/><stop offset="1" stop-color="${c.shade}" stop-opacity=".45"/></linearGradient>` +
        `<radialGradient id="${id}k"><stop offset="0" stop-color="${BLUSH}" stop-opacity=".8"/><stop offset="1" stop-color="${BLUSH}" stop-opacity="0"/></radialGradient>`
      : "") +
    `</defs>`;

  // ---------- blush ----------
  const bx = ex + 4;
  const blushAttrs = soft ? `fill="url(#${id}k)" rx="7.5" ry="5"` : `fill="${BLUSH}" opacity=".35" rx="5.5" ry="3.4"`;
  const blush = `<ellipse cx="${n(50 - bx)}" cy="${n(ey + 6)}" ${blushAttrs}/><ellipse cx="${n(50 + bx)}" cy="${n(ey + 6)}" ${blushAttrs}/>`;

  // ---------- eyes ----------
  const odd = v("eyeColor") === "odd";
  const iris = (right: boolean) => (odd ? EYE_COLORS[right ? 2 : 0] : EYE_COLORS[t.eyeColor]);
  const ring = dark ? ` stroke="${c.ink}" stroke-width=".9"` : "";
  const eye = (kind: EyeKind, x: number, y: number, right: boolean): string => {
    const glint = (r: number, dx: number, dy: number) => `<circle cx="${n(x + dx)}" cy="${n(y + dy)}" r="${r}" fill="#fff"/>`;
    switch (kind) {
      case "dot":
        return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="2.6" ry="3.1" fill="${PUPIL}"${ring}/>` + glint(0.9, 0.9, -1.2);
      case "shiny":
      case "big": {
        const s = kind === "big" ? 1.2 : 1;
        return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(3.4 * s)}" ry="${n(4.1 * s)}" fill="${PUPIL}"${ring}/>` + glint(n(1.35 * s), 1.1 * s, -1.6 * s) + glint(0.6, -1.1 * s, 1.7 * s);
      }
      case "iris":
        return `<circle cx="${n(x)}" cy="${n(y)}" r="3.8" fill="${iris(right)}" stroke="${dark ? c.ink : PUPIL}" stroke-width=".9"/><ellipse cx="${n(x)}" cy="${n(y)}" rx="1.6" ry="2.5" fill="${PUPIL}"/>` + glint(1.1, 1.2, -1.3);
      case "happy":
        return `<path d="M${n(x - 3.6)} ${n(y + 1)}Q${n(x)} ${n(y - 3.4)} ${n(x + 3.6)} ${n(y + 1)}" ${line(c.ink, 1.7)}/>`;
      case "calm":
        return `<path d="M${n(x - 3.6)} ${n(y - 0.5)}Q${n(x)} ${n(y + 2.6)} ${n(x + 3.6)} ${n(y - 0.5)}" ${line(c.ink, 1.7)}/>`;
      case "heart":
        return heart(x, y, 1, "#ff6f8e");
      case "star": {
        const pts = Array.from({ length: 10 }, (_, i) => {
          const a = (i * Math.PI) / 5 - Math.PI / 2;
          const r = i % 2 ? 1.7 : 4.2;
          return p([x + r * Math.cos(a), y + r * Math.sin(a)]);
        });
        return `<path d="M${pts.join("L")}Z" fill="${PUPIL}" stroke-linejoin="round"${ring || ` stroke="${PUPIL}" stroke-width=".8"`}/>` + glint(0.8, 0.9, -1);
      }
      case "spiral":
        return `<path d="M${n(x)} ${n(y)}a.8 .8 0 1 1 1.6 0a1.6 1.6 0 1 1-3.2 0a2.4 2.4 0 1 1 4.8 0a3.2 3.2 0 1 1-6.4 0" ${line(c.ink, 1)}/>`;
      case "half":
        return `<path d="M${n(x - 2.8)} ${n(y - 0.4)}h5.6a2.8 2.8 0 0 1-5.6 0Z" fill="${PUPIL}"${ring}/><path d="M${n(x - 3.6)} ${n(y - 0.6)}h7.2" ${line(c.ink, 1.5)}/>`;
      case "aside":
        return `<ellipse cx="${n(x + 1.2)}" cy="${n(y + 1)}" rx="2.3" ry="2.8" fill="${PUPIL}"${ring}/>` + glint(0.8, 2, -0.2);
      case "scared":
        return `<circle cx="${n(x)}" cy="${n(y)}" r="3.6" fill="#fff" stroke="${c.ink}" stroke-width="1"/><circle cx="${n(x)}" cy="${n(y)}" r="1.2" fill="${PUPIL}"/>`;
    }
  };
  const traitEye = v("eyes") as EyeKind;
  const eyes = `<g class="cb-e">${eye(face[0] ?? traitEye, 50 - ex, ey, false)}${eye(face[1] ?? traitEye, 50 + ex, ey, true)}</g>`;

  // ---------- gaze: eyes move most, nose + mouth follow a little (parallax) ----------
  const cl = (k: number) => Math.max(-1, Math.min(1, Number(k) || 0));
  const [lx, ly] = look ? [cl(look[0]), cl(look[1])] : [0, 0];
  const shift = (kx: number, ky: number) => (lx || ly ? ` transform="translate(${n(lx * kx)} ${n(ly * ky)})"` : "");

  // ---------- brows ----------
  let brows = "";
  if (face[3] === "raise") {
    const yo = ey - 6;
    brows = `<path d="M${n(50 - ex - 3)} ${n(yo)}Q${n(50 - ex)} ${n(yo - 3)} ${n(50 - ex + 3)} ${n(yo - 0.5)}M${n(50 + ex - 3)} ${n(yo + 0.5)}h6" ${line(c.ink, 1.4)}/>`;
  } else if (face[3]) {
    const d = face[3] === "mad" ? 1 : -1;
    const yo = ey - 6;
    brows = `<path d="M${n(50 - ex - 3)} ${n(yo - d)}L${n(50 - ex + 2.5)} ${n(yo + d)}M${n(50 + ex + 3)} ${n(yo - d)}L${n(50 + ex - 2.5)} ${n(yo + d)}" ${line(c.ink, 1.5)}/>`;
  }

  // ---------- nose + mouth ----------
  const nose = `<path d="M48.3 ${n(ny)}Q50 ${n(ny - 0.9)} 51.7 ${n(ny)}Q51.4 ${n(ny + 1.6)} 50 ${n(ny + 2)}Q48.6 ${n(ny + 1.6)} 48.3 ${n(ny)}Z" fill="${c.nose}"/>`;
  const omega = `<path d="M50 ${n(ny + 1.9)}v.5M46.8 ${n(my)}Q48.4 ${n(my + 2.3)} 50 ${n(my + 0.4)}Q51.6 ${n(my + 2.3)} 53.2 ${n(my)}" ${line(c.ink, 1.2)}/>`;
  let mouth = "";
  switch (face[2] ?? v("mouth")) {
    case "omega":
      mouth = omega;
      break;
    case "open":
      mouth = `<path d="M47.4 ${n(my + 0.2)}Q50 ${n(my + 5.6)} 52.6 ${n(my + 0.2)}Z" fill="${MOUTH}" stroke="${c.ink}" stroke-width="1" stroke-linejoin="round"/><ellipse cx="50" cy="${n(my + 2.8)}" rx="1.3" ry=".8" fill="#ffa3b4"/>`;
      break;
    case "tiny":
      mouth = `<path d="M48.6 ${n(my)}Q50 ${n(my + 1.6)} 51.4 ${n(my)}" ${line(c.ink, 1.2)}/>`;
      break;
    case "tongue":
      mouth = `<path d="M48.8 ${n(my + 0.9)}h2.4v1.6a1.2 1.2 0 0 1-2.4 0Z" fill="#ff8da1" stroke="${c.ink}" stroke-width=".7"/>` + omega;
      break;
    case "o":
      mouth = `<ellipse cx="50" cy="${n(my + 1.8)}" rx="1.5" ry="1.9" fill="${MOUTH}" stroke="${c.ink}" stroke-width=".9"/>`;
      break;
    case "frown":
      mouth = `<path d="M47.6 ${n(my + 2)}Q50 ${n(my)} 52.4 ${n(my + 2)}" ${line(c.ink, 1.2)}/>`;
      break;
    case "wavy":
      mouth = `<path d="M46.6 ${n(my + 1.2)}q.85-1 1.7 0t1.7 0t1.7 0t1.7 0" ${line(c.ink, 1.1)}/>`;
      break;
    case "smirk":
      mouth = `<path d="M47.4 ${n(my + 0.6)}Q50.4 ${n(my + 2.6)} 53 ${n(my - 0.4)}" ${line(c.ink, 1.2)}/>`;
      break;
    case "kiss":
      mouth = `<path d="M49.4 ${n(my - 0.3)}q1.7.1 1.7 1.1t-1.3 1q1.3.1 1.3 1t-1.7 1.1" ${line(c.ink, 1.1)}/>`;
      break;
    case "lick":
      mouth = `<ellipse cx="52.4" cy="${n(my + 1.5)}" rx="1.4" ry="1.1" fill="#ff8da1" stroke="${c.ink}" stroke-width=".7" transform="rotate(-25 52.4 ${n(my + 1.5)})"/>` + omega;
      break;
    case "wail":
      mouth = `<path d="M46.8 ${n(my)}Q50 ${n(my + 7.5)} 53.2 ${n(my)}Z" fill="${MOUTH}" stroke="${c.ink}" stroke-width="1" stroke-linejoin="round"/><ellipse cx="50" cy="${n(my + 3.8)}" rx="1.6" ry="1" fill="#ffa3b4"/>`;
      break;
  }

  // ---------- whiskers (short, soft, just past the cheeks) ----------
  const count = t.whiskers; // index 0/1/2 → 0, 2 or 3 strokes
  let wd = "";
  for (let i = 0; count && i < count + 1; i++) {
    const kk = i - count / 2;
    const y0 = ey + 4.5 + kk * 2.6;
    wd += `M${n(50 - rx + 4)} ${n(y0)}L${n(50 - rx - 5)} ${n(y0 + kk * 2.4 - 0.4)}`;
  }
  const wAttrs = line(c.ink, 0.9, ' opacity=".4"');
  const whiskers = wd ? `<g class="cb-w"><path d="${wd}" ${wAttrs}/><path d="${wd}" ${wAttrs} ${MIRROR}/></g>` : "";

  // ---------- accessories ----------
  const [acc, accLine] = ACCENTS[t.bg];
  let extra = "";
  switch (v("extra")) {
    case "bow": {
      const x = n(50 + rx * 0.5);
      const y = n(top + 3);
      extra = `<path d="M${x} ${y}l-6-4.2q-1.4 4.2 0 8.4ZM${x} ${y}l6-4.2q1.4 4.2 0 8.4Z" fill="${acc}" stroke="${accLine}" stroke-width=".8" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="2" fill="${acc}" stroke="${accLine}" stroke-width=".8"/>`;
      break;
    }
    case "flower": {
      const x = 50 - rx * 0.5;
      const y = top + 4;
      extra =
        [0, 72, 144, 216, 288].map((a) => `<circle cx="${n(x + 2.5 * Math.cos((a * Math.PI) / 180))}" cy="${n(y + 2.5 * Math.sin((a * Math.PI) / 180))}" r="2.2" fill="${acc}"/>`).join("") +
        `<circle cx="${n(x)}" cy="${n(y)}" r="1.5" fill="#ffd86b"/>`;
      break;
    }
    case "hearts":
      extra = heart(86, 26, 0.9, "#ff8fab") + heart(92, 16, 0.55, "#ffb3c6");
      break;
    case "sparkles":
      extra = star(13, 24, 4.2, "#ffd86b") + star(88, 32, 3, "#ff9fbd") + star(85, 13, 2.2, "#a9c8ff");
      break;
    case "bell": {
      const yb = CY + ry;
      extra =
        `<path d="M${n(50 - rx * 0.45)} ${n(yb - 4)}Q50 ${n(yb + 1.5)} ${n(50 + rx * 0.45)} ${n(yb - 4)}" ${line(acc, 2.6)}/>` +
        `<circle cx="50" cy="${n(yb + 0.6)}" r="2.8" fill="#ffd25e" stroke="#d9a72c" stroke-width=".8"/><path d="M50 ${n(yb + 1)}v1.8" ${line("#b88a1f", 0.8)}/>`;
      break;
    }
  }

  // ---------- expression marks ----------
  const MARKS: Record<string, () => string> = {
    zzz: () => `<path d="M78 17h5l-5 6h5M86 8h3.5l-3.5 4h3.5" ${line("#9a95b8", 1.5)}/>`,
    tear: () => `<path d="M${n(50 - ex - 2)} ${n(ey + 4)}c-2 3-2 5.2 0 5.2s2-2.2 0-5.2Z" fill="#8fd0f5"/>`,
    hearts: () => heart(84, 24, 0.8, "#ff8fab") + heart(16, 30, 0.6, "#ffb3c6"),
    sparkle: () => star(13, 26, 4.2, "#ffd86b") + star(87, 24, 3.4, "#ffd86b") + star(82, 12, 2, "#ff9fbd"),
    tears: () =>
      `<path d="M${n(50 - ex - 1)} ${n(ey + 2)}q-1 4 .4 9M${n(50 + ex + 1)} ${n(ey + 2)}q1 4-.4 9" ${line("#8fd0f5", 2.2, ' opacity=".9"')}/>`,
    glasses: () =>
      `<path d="M${n(50 - ex - 6)} ${n(ey - 4)}h12v3.5a5 5 0 0 1-12 0ZM${n(50 + ex - 6)} ${n(ey - 4)}h12v3.5a5 5 0 0 1-12 0Z" fill="#2a2433"/>` +
      `<path d="M${n(50 - ex + 6)} ${n(ey - 3)}H${n(50 + ex - 6)}" ${line("#2a2433", 1.4)}/>` +
      `<path d="M${n(50 - ex - 3.5)} ${n(ey - 2)}l2.4-.8M${n(50 + ex - 3.5)} ${n(ey - 2)}l2.4-.8" ${line("#fff", 1, ' opacity=".75"')}/>`,
    blushy: () => {
      const d = `M${n(50 - bx - 3)} ${n(ey + 7)}l1.3-2m1.2 2l1.3-2m1.2 2l1.3-2`;
      return `<path d="${d}" ${line("#ff7f9a", 0.9)}/><path d="${d}" ${line("#ff7f9a", 0.9)} ${MIRROR}/>`;
    },
    kissheart: () => heart(60, my + 1, 0.55, "#ff6f8e"),
    question: () => `<path d="M80.5 19q0-4 3.6-4t3.6 3.2q0 2-3 3v2.2M84.6 26.6v.2" ${line("#9a95b8", 1.9)}/>`,
    paws: () => {
      const st = `fill="${c.base}" stroke="${c.line}" stroke-width="1.3" stroke-linejoin="round"`;
      return [-1, 1]
        .map((d) => {
          const x = 50 + d * (ex + 1);
          const y = ey + 0.5;
          // chubby forearm rising from below the frame, then a round mitten with three toes
          return (
            `<path d="M${n(x - 6.5 + d * 3)} 101Q${n(x - 6 + d * 1.5)} ${n(y + 12)} ${n(x - 6)} ${n(y + 3)}H${n(x + 6)}Q${n(x + 6 + d * 1.5)} ${n(y + 12)} ${n(x + 6.5 + d * 3)} 101" ${st}/>` +
            `<path d="M${n(x - 8.6)} ${n(y + 1)}C${n(x - 9)} ${n(y - 6)} ${n(x - 5)} ${n(y - 8.6)} ${n(x)} ${n(y - 8.6)}S${n(x + 9)} ${n(y - 6)} ${n(x + 8.6)} ${n(y + 1)}C${n(x + 8.4)} ${n(y + 6.8)} ${n(x + 4)} ${n(y + 7.6)} ${n(x)} ${n(y + 7.6)}S${n(x - 8.4)} ${n(y + 6.8)} ${n(x - 8.6)} ${n(y + 1)}Z" ${st}/>` +
            `<path d="M${n(x - 2.9)} ${n(y - 8.2)}v3.4M${n(x + 2.9)} ${n(y - 8.2)}v3.4" ${line(c.line, 1.2)}/>`
          );
        })
        .join("");
    },
    sweat: () => `<path d="M${n(50 + rx * 0.72)} ${n(CY - ry * 0.45)}c-2 3.2-2 5.4 0 5.4s2-2.2 0-5.4Z" fill="#9fd8f8" stroke="#6fb7e3" stroke-width=".6"/>`,
  };
  const marks = face[4].split(" ");
  const mark = marks.map((m) => (m !== "glasses" && MARKS[m] ? MARKS[m]() : "")).join("");
  const onEyes = marks.includes("glasses") ? MARKS.glasses() : "";

  return (
    defs +
    border +
    (fluffD ? `<path d="${fluffD}" fill="${c.base}"${outline}/>` : "") +
    earsSvg +
    `<path d="${head}" fill="${fill}"${outline}/>` +
    clipped +
    blush +
    `<g class="cb-g"${shift(3.2, 2.6)}>${eyes}${brows}${onEyes}</g>` +
    `<g class="cb-f"${shift(1.5, 1.1)}>${nose}${mouth}</g>` +
    whiskers +
    extra +
    mark
  );
}
