import {
  BREEDS, catobatar, catobatarUri, CatobatarOptions, describe, EXPRESSIONS, Expression, Style, STYLES,
  TraitName, TraitPins, TRAITS, TRAIT_NAMES, TRAIT_VARIANTS,
} from "../src/index";
import { FILES, Framework, highlight, PMS, snippet } from "./code";
import { setSceneTheme, startScene } from "./scene";
import { applyStatic, lang, setLang, T } from "./i18n";

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ================= labels (FR / EN, see i18n.ts) =================
const moodLabel = (e: Expression) => T().mood[e];
const variantLabel = (t: TraitName, v: string) => T().variant[t][(TRAIT_VARIANTS[t] as readonly string[]).indexOf(v)];
const BACKGROUND_VALUES = ["none", "circle", "square", "squircle"] as const;
const BREED_DRIVEN = ["head", "ears", "coat", "pattern", "eyeColor", "whiskers"];
const FIRST = ["léa", "tom", "inès", "hugo", "chloé", "nathan", "emma", "lucas", "jade", "louis", "zoé", "malo", "lina", "noah", "manon", "yanis", "sarah", "théo", "alice", "sacha", "anna", "jules", "mia", "adam"];
const PETS = ["mochi", "luna", "pixel", "caramel", "félix", "sushi", "plume", "noisette", "tigrou", "boba", "zéphyr", "comète", "gaufre", "neko", "biscuit", "praline"];

// ================= state (mirrored in the URL) =================
type Bg = NonNullable<CatobatarOptions["background"]>;
type Anim = "" | "hover" | "always";
const DEFAULTS = { name: "alice@example.com", expression: "idle" as Expression, background: "squircle" as Bg, animate: "always" as Anim, style: "kawaii" as Style };
const state = { ...DEFAULTS, pins: {} as Record<string, string>, framework: "js" as Framework, pm: "npm" as keyof typeof PMS };

function readUrl() {
  const p = new URLSearchParams(location.search);
  state.name = p.get("name") ?? DEFAULTS.name;
  const e = p.get("expression") as Expression;
  if (EXPRESSIONS.includes(e)) state.expression = e;
  const bg = p.get("background") as Bg;
  if ((BACKGROUND_VALUES as readonly string[]).includes(bg)) state.background = bg;
  const an = p.get("animate");
  if (an === "none" || an === "hover" || an === "always") state.animate = an === "none" ? "" : an;
  const st = p.get("style") as Style;
  if (STYLES.includes(st)) state.style = st;
  if (p.has("shape") && !p.has("head")) p.set("head", p.get("shape")!); // alias, like ?shape=boxy
  for (const t of TRAIT_NAMES) {
    const v = p.get(t);
    if (v && (TRAIT_VARIANTS[t] as readonly string[]).includes(v)) state.pins[t] = v;
  }
}

function writeUrl() {
  const p = new URLSearchParams();
  if (state.name !== DEFAULTS.name) p.set("name", state.name);
  if (state.style !== DEFAULTS.style) p.set("style", state.style);
  if (state.expression !== DEFAULTS.expression) p.set("expression", state.expression);
  if (state.background !== DEFAULTS.background) p.set("background", state.background);
  if (state.animate !== DEFAULTS.animate) p.set("animate", state.animate || "none");
  for (const [k, v] of Object.entries(state.pins)) p.set(k, v);
  const lp = new URLSearchParams(location.search).get("lang");
  if (lp) p.set("lang", lang);
  const qs = p.toString();
  history.replaceState(null, "", (qs ? `?${qs}` : location.pathname) + location.hash);
}

const pins = (): TraitPins => state.pins as TraitPins;
const options = (): CatobatarOptions => ({
  background: state.background,
  expression: state.expression,
  animate: state.animate || undefined,
  style: state.style,
  traits: pins(),
});

// ================= helpers =================
let toastTimer = 0;
function toast(msg: string) {
  const el = $("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el.classList.remove("show"), 1700);
}
async function copy(text: string, msg = T().copied) {
  try {
    await navigator.clipboard.writeText(text);
    toast(msg);
  } catch {
    toast(T().copyFail);
  }
}
/** Little confetti of paws and hearts flying out of an element. */
const BURST = ["✦", "♥", "✿", "★", "●"];
const BURST_COLORS = ["#ff4f8b", "#7a4dff", "#2fa8ff", "#ffb020", "#25b27f"];
function burst(el: Element, n = 14) {
  if (reduced) return;
  const r = el.getBoundingClientRect();
  for (let i = 0; i < n; i++) {
    const s = document.createElement("span");
    s.className = "burst";
    s.textContent = BURST[i % BURST.length];
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.4;
    const d = 46 + Math.random() * 70;
    s.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;--x:${(Math.cos(a) * d).toFixed(1)}px;--y:${(Math.sin(a) * d - 20).toFixed(1)}px;--r:${Math.round(Math.random() * 360 - 180)}deg;color:${BURST_COLORS[i % BURST_COLORS.length]}`;
    document.body.append(s);
    s.addEventListener("animationend", () => s.remove());
  }
}
const attr = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const randomName = () => `${PETS[Math.floor(Math.random() * PETS.length)]}-${Math.floor(Math.random() * 900 + 100)}`;
/** Swap content and replay a pop animation. */
function popInto(el: HTMLElement, svg: string) {
  const wrap = document.createElement("div");
  wrap.innerHTML = svg;
  if (!reduced) wrap.className = "pop";
  el.replaceChildren(wrap);
}

/** Segmented control. `items` is re-read on every sync, so labels follow the language. */
function segmented<V extends string>(el: HTMLElement, items: () => readonly (readonly [V, string, string?])[], get: () => V, set: (v: V) => void) {
  let painted = "";
  el.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-v]");
    if (!b) return;
    set(b.dataset.v as V);
    render();
    b.scrollIntoView({ block: "nearest", inline: "center", behavior: reduced ? "auto" : "smooth" });
  });
  return () => {
    const list = items();
    const key = list.map(([, l]) => l).join("|");
    if (key !== painted) {
      painted = key;
      el.innerHTML = list.map(([v, label, tip]) => `<button type="button" data-v="${v}"${tip ? ` title="${attr(tip)}" aria-label="${attr(tip)}"` : ""}>${label}</button>`).join("");
    }
    el.querySelectorAll<HTMLButtonElement>("button").forEach((b) => b.classList.toggle("on", b.dataset.v === get()));
  };
}

// ================= hero =================
const heroName = $<HTMLInputElement>("hero-name");
const genName = $<HTMLInputElement>("gen-name");
let heroMood: Expression = "idle";
let heroKey = "";

function renderHero() {
  const mood = state.expression !== "idle" ? state.expression : heroMood;
  const key = `${state.name}|${state.style}|${mood}|${JSON.stringify(state.pins)}|${lang}`;
  if (key === heroKey) return;
  heroKey = key;
  popInto($("hero-cat"), catobatar(state.name, { traits: pins(), style: state.style, expression: mood, animate: "always", title: T().catOf(state.name) }));
  const chip = $("mood-chip");
  chip.textContent = moodLabel(mood);
  chip.classList.remove("bump");
  void chip.offsetWidth;
  chip.classList.add("bump");
}

function renderOrbit() {
  $("orbit").innerHTML = [0, 1, 2, 3, 4]
    .map((i) => `<img alt="" style="--a:${i * 72}deg" src="${catobatarUri(`${state.name}#${i}`, { style: state.style, expression: EXPRESSIONS[(i * 5 + 1) % EXPRESSIONS.length], background: "circle" })}">`)
    .join("");
}

// cycle through moods while the hero is idle and visible
let heroVisible = true;
let lastMouse = -1e9; // the mood carousel pauses while the mouse moves, so the eyes can follow it
if (!reduced)
  setInterval(() => {
    if (!heroVisible || document.hidden || state.expression !== "idle" || performance.now() - lastMouse < 3500) return;
    heroMood = EXPRESSIONS[(EXPRESSIONS.indexOf(heroMood) + 1) % EXPRESSIONS.length];
    renderHero();
  }, 2400);

// 3D tilt following the pointer
const stage = $("stage");
stage.addEventListener("pointermove", (e) => {
  const r = stage.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5;
  const y = (e.clientY - r.top) / r.height - 0.5;
  $("hero-cat").style.setProperty("--rx", `${x * 22}deg`);
  $("hero-cat").style.setProperty("--ry", `${-y * 22}deg`);
});
stage.addEventListener("pointerleave", () => {
  $("hero-cat").style.setProperty("--rx", "0deg");
  $("hero-cat").style.setProperty("--ry", "0deg");
});

// wordmark letters
const wm = $("wordmark");
wm.setAttribute("aria-label", wm.textContent ?? "");
wm.innerHTML = [...(wm.textContent ?? "")].map((ch, i) => `<span class="ch" style="--i:${i}" aria-hidden="true">${ch}</span>`).join("");

// ================= main render =================
const segSync: (() => void)[] = [];
let lastStyle = "";
let genKey = "";

function render() {
  const o = options();
  const st = state.style;
  const d = describe(state.name, { traits: pins() });

  if (document.activeElement !== heroName) heroName.value = state.name;
  if (document.activeElement !== genName) genName.value = state.name;

  renderHero();
  $("hero-traits").innerHTML = (["breed", "coat", "pattern", "ears", "eyes"] as TraitName[])
    .map((t) => `<span><em>${T().trait[t]}</em>${variantLabel(t, d[t] as string)}</span>`)
    .join("");
  const brand = catobatar(state.name, { traits: pins(), animate: "hover", style: st });
  $("brand-cat").innerHTML = brand;
  $("foot-cat").innerHTML = brand;
  ($("favicon") as HTMLLinkElement).href = catobatarUri(state.name, { traits: pins(), background: "squircle", style: st });

  // integrate
  $("install-cmd").textContent = PMS[state.pm];
  $("pm-tabs").querySelectorAll<HTMLButtonElement>("button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.pm === state.pm)));
  $("config-file").textContent = FILES[state.framework];
  const code = snippet(state.framework, state.name, o, `${d.breed} · ${d.coat} · ${d.pattern} · ${st}`);
  $("config-code").dataset.raw = code;
  $("config-code").innerHTML = highlight(code);

  // editor
  const key = JSON.stringify([state.name, o]);
  if (key !== genKey) {
    genKey = key;
    popInto($("gen-cat"), catobatar(state.name, o));
  }
  segSync.forEach((s) => s());
  for (const t of TRAIT_NAMES) {
    const row = sliders.querySelector<HTMLElement>(`[data-row="${t}"]`)!;
    const pinned = t in state.pins;
    row.classList.toggle("pinned", pinned);
    const lock = row.querySelector<HTMLButtonElement>("[data-lock]")!;
    lock.setAttribute("aria-pressed", String(pinned));
    lock.setAttribute("aria-label", pinned ? T().unpin(T().trait[t]) : T().pin(T().trait[t]));
    lock.title = pinned ? T().locked : T().fromName;
    row.querySelector("output")!.textContent = variantLabel(t, d[t] as string);
  }
  $("gen-caption").innerHTML =
    `<span>${moodLabel(state.expression)}</span>` +
    (["breed", "coat", "pattern"] as TraitName[]).map((t) => `<span>${variantLabel(t, d[t] as string)}</span>`).join("");

  // tiles
  $("expressions").innerHTML = EXPRESSIONS.map(
    (e, i) => `<button type="button" class="tile${e === state.expression ? " on" : ""}" style="--i:${i}" data-expr="${e}"><img alt="" src="${catobatarUri(state.name, { expression: e, background: "circle", traits: pins(), style: st })}"><span>${moodLabel(e)}</span></button>`,
  ).join("");
  const own: Record<string, unknown> = { ...pins() };
  for (const t of BREED_DRIVEN) delete own[t];
  $("breed-grid").innerHTML = TRAIT_VARIANTS.breed.map(
    (b, i) => `<button type="button" class="tile${b === state.pins.breed ? " on" : ""}" style="--i:${i}" data-breed="${b}"><img alt="" src="${catobatarUri(state.name, { traits: { ...(own as TraitPins), breed: b }, background: "squircle", style: st })}"><b>${cap(T().variant.breed[i])}</b><small>${T().breedTxt[i]}</small></button>`,
  ).join("");
  $("style-grid").innerHTML = STYLES.map(
    (s, i) => `<button type="button" class="tile${s === st ? " on" : ""}" style="--i:${i}" data-style="${s}"><img alt="" src="${catobatarUri(state.name, { traits: pins(), style: s, expression: state.expression })}"><b>${cap(s)}</b><small>${T().styleTxt[s]}</small><code>style: "${s}"</code></button>`,
  ).join("");

  if (st !== lastStyle) {
    lastStyle = st;
    renderOrbit();
    renderChat();
    renderWall();
    renderRibbon();
    loginKey = "";
    renderLogin();
  }
  writeUrl();
}

function setName(name: string) {
  state.name = name;
  renderOrbit();
  render();
}

// ================= wiring: hero + integrate =================
heroName.addEventListener("input", () => setName(heroName.value));
$("shuffle").addEventListener("click", () => setName(randomName()));
$("pm-tabs").innerHTML = Object.keys(PMS).map((pm) => `<button type="button" role="tab" data-pm="${pm}">${pm}</button>`).join("");
$("pm-tabs").addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-pm]");
  if (b) {
    state.pm = b.dataset.pm as typeof state.pm;
    render();
  }
});
$<HTMLSelectElement>("framework").addEventListener("change", (e) => {
  state.framework = (e.target as HTMLSelectElement).value as Framework;
  render();
});
document.addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>("[data-copy],[data-copy-text]");
  if (!b) return;
  if (b.dataset.copyText) return void copy(b.dataset.copyText);
  const el = $(b.dataset.copy!);
  copy(el.dataset.raw ?? el.textContent ?? "");
});

// ================= wiring: editor =================
genName.addEventListener("input", () => setName(genName.value));
const clearBreedDriven = () => BREED_DRIVEN.forEach((t) => delete state.pins[t]);

const sliders = $("trait-sliders");
const LOCK_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path class="shackle" d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>`;
sliders.innerHTML = TRAIT_NAMES.map(
  (t) => `<div class="trait" data-row="${t}">
    <span class="trait-name" data-trait-label="${t}"></span>
    <span class="stepper"><button type="button" data-step="-1" data-t="${t}">‹</button><output></output><button type="button" data-step="1" data-t="${t}">›</button></span>
    <button type="button" class="lock" data-lock="${t}">${LOCK_SVG}</button></div>`,
).join("");
function labelSliders() {
  for (const t of TRAIT_NAMES) {
    sliders.querySelector(`[data-trait-label="${t}"]`)!.textContent = T().trait[t];
    sliders.querySelector(`[data-t="${t}"][data-step="-1"]`)!.setAttribute("aria-label", `${T().trait[t]}, ${T().prev}`);
    sliders.querySelector(`[data-t="${t}"][data-step="1"]`)!.setAttribute("aria-label", `${T().trait[t]}, ${T().next}`);
  }
}
sliders.addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button");
  if (!b) return;
  const t = (b.dataset.t ?? b.dataset.lock) as TraitName;
  const d = describe(state.name, { traits: pins() });
  const list = TRAIT_VARIANTS[t] as readonly string[];
  if (b.dataset.lock && t in state.pins) {
    delete state.pins[t];
    if (t === "breed") clearBreedDriven();
  } else {
    const step = Number(b.dataset.step ?? 0);
    if (t === "breed") clearBreedDriven();
    state.pins[t] = list[(list.indexOf(d[t] as string) + step + list.length) % list.length];
  }
  render();
});

segSync.push(
  segmented($("seg-style"), () => STYLES.map((x) => [x, x] as const), () => state.style, (v) => (state.style = v)),
  segmented(
    $("seg-breed"),
    () => {
      const own: Record<string, unknown> = { ...pins() };
      for (const t of [...BREED_DRIVEN, "breed"]) delete own[t];
      const tile = (b: string, label: string) =>
        `<img alt="" src="${catobatarUri(state.name, { traits: (b ? { ...own, breed: b } : own) as TraitPins, style: state.style })}"><span>${label}</span>`;
      return [["", tile("", T().auto)] as const, ...TRAIT_VARIANTS.breed.map((b, i) => [b, tile(b, T().variant.breed[i])] as const)];
    },
    () => state.pins.breed ?? "",
    (v) => {
      clearBreedDriven(); // a new breed brings its own head, ears, coat, pattern and eyes
      if (v) state.pins.breed = v;
      else delete state.pins.breed;
    },
  ),
  // each mood is shown by the user's own cat making that face, not by a generic emoji
  segmented(
    $("seg-expression"),
    () => EXPRESSIONS.map((e) => [e, `<img alt="" src="${catobatarUri(state.name, { expression: e, traits: pins(), style: state.style })}">`, T().mood[e]] as const),
    () => state.expression,
    (v) => (state.expression = v),
  ),
  segmented($("seg-background"), () => T().backgrounds, () => state.background, (v) => (state.background = v)),
  segmented($("seg-animate"), () => T().animations, () => state.animate, (v) => (state.animate = v)),
);

$("randomize").addEventListener("click", () => {
  state.name = randomName();
  state.pins = {};
  state.expression = EXPRESSIONS[Math.floor(Math.random() * EXPRESSIONS.length)];
  renderOrbit();
  render();
});
$("reset").addEventListener("click", () => {
  Object.assign(state, { ...DEFAULTS, name: state.name, pins: {} });
  render();
});
$("share").addEventListener("click", () => copy(location.href, T().linkCopied));

// tiles
$("expressions").addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-expr]");
  if (b) {
    state.expression = b.dataset.expr as Expression;
    render();
  }
});
$("breed-grid").addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-breed]");
  if (!b) return;
  clearBreedDriven();
  if (state.pins.breed === b.dataset.breed) delete state.pins.breed;
  else state.pins.breed = b.dataset.breed!;
  render();
  toast(state.pins.breed ? T().breedPinned(variantLabel("breed", b.dataset.breed!)) : T().breedAuto);
});
$("style-grid").addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-style]");
  if (b) {
    state.style = b.dataset.style as Style;
    render();
  }
});

// downloads
const slug = () => state.name.trim().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "chat";
function download(href: string, filename: string) {
  const a = document.createElement("a");
  a.href = href;
  a.download = filename;
  a.click();
}
$("dl-svg").addEventListener("click", () => {
  const url = URL.createObjectURL(new Blob([catobatar(state.name, { ...options(), animate: undefined })], { type: "image/svg+xml" }));
  download(url, `catobatar-${slug()}.svg`);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
$("dl-png").addEventListener("click", () => {
  const img = new Image();
  img.onload = () => {
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    c.getContext("2d")!.drawImage(img, 0, 0, 512, 512);
    download(c.toDataURL("image/png"), `catobatar-${slug()}.png`);
  };
  img.src = catobatarUri(state.name, { ...options(), animate: undefined, size: 512 });
});
$("copy-svg").addEventListener("click", () => copy(catobatar(state.name, options()), T().svgCopied));

// ================= gaze: cats look at the pointer / the caret =================
/** Points the cat inside `el` towards screen point (x, y), through the --lx/--ly CSS vars. */
function gaze(el: HTMLElement, x: number, y: number, reach = 280) {
  const r = el.getBoundingClientRect();
  const dx = x - (r.left + r.width / 2);
  const dy = y - (r.top + r.height * 0.55);
  const m = Math.hypot(dx, dy) || 1;
  const k = Math.min(1, m / reach) / m; // close → small glance, far → full turn
  el.style.setProperty("--lx", (dx * k).toFixed(3));
  el.style.setProperty("--ly", (dy * k).toFixed(3));
}
const centre = (el: HTMLElement) => {
  el.style.setProperty("--lx", "0");
  el.style.setProperty("--ly", "0");
};

// ================= examples: login =================
const loginCat = $("login-cat");
const loginId = $<HTMLInputElement>("login-id");
const loginPw = $<HTMLInputElement>("login-pw");
const loginEye = $("login-eye");
const loginHint = $("login-hint");
let loginMood: Expression = "idle";
let loginKey = "";
let showPw = false;
let moodTimer = 0;

function renderLogin() {
  const name = loginId.value.trim() || T().guest;
  const mood: Expression = showPw ? "hide" : loginMood;
  const key = `${name}|${mood}|${state.style}`;
  if (key === loginKey) return;
  loginKey = key;
  // closed-eye looks can't follow anything: open them for this demo
  const eyes = describe(name).eyes;
  const traits: TraitPins = eyes === "happy" || eyes === "calm" ? { eyes: "shiny" } : {};
  popInto(loginCat, catobatar(name, { expression: mood, style: state.style, animate: "always", background: "squircle", traits }));
}
function hint(text: string) {
  if (loginHint.textContent === text) return;
  loginHint.textContent = text;
  loginHint.classList.remove("bump");
  void loginHint.offsetWidth;
  loginHint.classList.add("bump");
}
function setLoginMood(m: Expression, ms = 0) {
  clearTimeout(moodTimer);
  loginMood = m;
  renderLogin();
  if (ms) moodTimer = window.setTimeout(() => setLoginMood("idle"), ms);
}

// caret position on screen: text width up to the caret, measured with the input's own font
const measure = document.createElement("canvas").getContext("2d")!;
function lookAtCaret(input: HTMLInputElement) {
  const cs = getComputedStyle(input);
  measure.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  const upto = input.value.slice(0, input.selectionStart ?? input.value.length);
  const text = input.type === "password" ? "•".repeat(upto.length) : upto;
  const r = input.getBoundingClientRect();
  const left = r.left + parseFloat(cs.paddingLeft);
  const x = Math.min(left + measure.measureText(text).width - input.scrollLeft, r.right - parseFloat(cs.paddingRight));
  gaze(loginCat, x, r.top + r.height / 2, 200);
}

function onIdTyped() {
  const name = loginId.value.trim();
  if (!name) hint(T().hiWho);
  else {
    const d = describe(name);
    hint(T().niceToMeet(variantLabel("breed", d.breed), variantLabel("coat", d.coat)));
  }
  renderLogin();
}
for (const input of [loginId, loginPw])
  for (const ev of ["input", "focus", "click", "keyup", "select"])
    input.addEventListener(ev, () => requestAnimationFrame(() => lookAtCaret(input)));
loginId.addEventListener("input", onIdTyped);
loginPw.addEventListener("focus", () => hint(showPw ? T().noPeek : T().onlyDots));
loginId.addEventListener("focus", onIdTyped);
const labelEye = () => loginEye.setAttribute("aria-label", showPw ? T().hidePw : T().showPw);
loginEye.addEventListener("click", () => {
  showPw = !showPw;
  loginPw.type = showPw ? "text" : "password";
  loginEye.setAttribute("aria-pressed", String(showPw));
  labelEye();
  hint(showPw ? T().noPeek : T().reopen);
  renderLogin();
  loginPw.focus();
});
$("login-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const card = loginCat.closest<HTMLElement>(".login")!;
  const fail = (msg: string, field: HTMLInputElement) => {
    hint(msg);
    setLoginMood("confused", 2200);
    card.classList.remove("shake");
    void card.offsetWidth;
    card.classList.add("shake");
    field.focus();
  };
  if (!loginId.value.trim()) return fail(T().needId, loginId);
  if (!loginPw.value) return fail(T().needPw, loginPw);
  if (showPw) loginEye.click();
  hint(T().welcome(loginId.value.trim()));
  setLoginMood("excited", 2600);
});

// pointer follow: hero cat always, login cat when no field has focus
const heroCat = $("hero-cat");
let px = -1;
let py = -1;
let gazeQueued = false;
addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse") return;
  px = e.clientX;
  py = e.clientY;
  lastMouse = performance.now();
  if (heroMood !== "idle" && heroVisible) {
    heroMood = "idle";
    renderHero();
  }
  if (gazeQueued) return;
  gazeQueued = true;
  requestAnimationFrame(() => {
    gazeQueued = false;
    if (heroVisible) gaze(heroCat, px, py);
    const typing = document.activeElement === loginId || document.activeElement === loginPw;
    if (!typing) gaze(loginCat, px, py);
  });
}, { passive: true });
document.documentElement.addEventListener("pointerleave", () => {
  centre(heroCat);
  if (document.activeElement !== loginId && document.activeElement !== loginPw) centre(loginCat);
});

// ================= ribbon =================
function renderRibbon() {
  const row = (offset: number) => {
    const imgs = Array.from({ length: 22 }, (_, i) => {
      const n = `${FIRST[(i + offset) % FIRST.length]}.${PETS[(i * 3 + offset) % PETS.length]}`;
      return `<img alt="" loading="lazy" src="${catobatarUri(n, { style: state.style, expression: EXPRESSIONS[(i + offset) % EXPRESSIONS.length], background: "squircle" })}">`;
    }).join("");
    return imgs + imgs; // doubled for a seamless loop
  };
  $("track-a").innerHTML = row(0);
  $("track-b").innerHTML = row(7);
}

// ================= chat demo =================
function renderChat() {
  let prev = "";
  const CHAT = T().chat;
  $("chat-log").innerHTML =
    CHAT.map(([who, time, text, expr], i) => {
      const same = who === prev;
      prev = who;
      const avatar = same ? "<span></span>" : `<img alt="" src="${catobatarUri(who, { expression: expr, style: state.style })}">`;
      return `<div class="msg${same ? " cont" : ""}" style="--i:${i}">${avatar}<div>${same ? "" : `<b>${who}</b><time>${time}</time>`}<p>${text}</p></div></div>`;
    }).join("") +
    `<div class="msg typing" style="--i:${CHAT.length}"><img alt="" src="${catobatarUri("inès", { expression: "yummy", style: state.style })}"><div><p><i></i><i></i><i></i> ${T().typing("inès")}</p></div></div>`;
  $("chat-faces").innerHTML =
    ["léa", "tom", "inès", "hugo"].map((n) => `<img alt="${n}" src="${catobatarUri(n, { background: "circle", style: state.style })}">`).join("") + `<span>+8</span>`;
}

// ================= wall =================
const ME_KEY = "catobatar:me";
let zoom = 1;
function wallNames(): string[] {
  const names: string[] = [];
  for (let i = 0; names.length < 240; i++) {
    const a = FIRST[i % FIRST.length];
    const b = PETS[(i * 7) % PETS.length];
    names.push(i % 3 === 0 ? `${a}.${b}` : i % 3 === 1 ? `${a}${(i * 37) % 100}` : `${b}_${a}`);
  }
  return names;
}
function renderWall() {
  const me = localStorage.getItem(ME_KEY);
  const names = me ? [me, ...wallNames().slice(0, -1)] : wallNames();
  $("wall-grid").innerHTML = names
    .map((n, i) => `<button type="button" data-name="${attr(n)}" class="${me && i === 0 ? "me" : ""}" title="${attr(n)}" style="--i:${Math.min(i, 60)}"><img alt="${attr(n)}" loading="lazy" src="${catobatarUri(n, { style: state.style })}"></button>`)
    .join("");
}
$("wall-grid").addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-name]");
  if (!b) return;
  setName(b.dataset.name!);
  $("editor").scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
});
$("wall-add").addEventListener("click", () => {
  localStorage.setItem(ME_KEY, state.name);
  renderWall();
  $("wall-grid").scrollTo({ top: 0, behavior: "smooth" });
  toast(T().onWall(state.name));
});
const setZoom = (z: number) => {
  zoom = Math.min(2, Math.max(0.6, z));
  $("wall-grid").style.setProperty("--cell", `${Math.round((innerWidth < 640 ? 60 : 76) * zoom)}px`);
};
$("zoom-in").addEventListener("click", () => setZoom(zoom + 0.2));
$("zoom-out").addEventListener("click", () => setZoom(zoom - 0.2));

// ================= docs + stats =================
const alice = describe("alice");
$("doc-api").innerHTML = highlight(
  `import { catobatar, catobatarUri, describe } from "catobatar";\n\n` +
    `catobatar("alice");     // "<svg …>"\n` +
    `catobatarUri("alice");  // "data:image/svg+xml,…"\n` +
    `describe("alice");      // { breed: "${alice.breed}", … }\n\n` +
    `catobatar("alice", {\n  size: 64,\n  style: "sticker",\n  expression: "excited",\n  background: "circle",\n  animate: "hover",\n  traits: { breed: "persian", coat: "lilac" },\n});`,
);
$("doc-expr").innerHTML = EXPRESSIONS.map((e) => `<i>${e}</i>`).join("");
$("doc-traits").innerHTML = TRAIT_NAMES.map(
  (t) =>
    `<div class="trait-card"><header><code>${t}</code><span>${TRAIT_VARIANTS[t].length}</span></header>` +
    `<span class="chips">${TRAIT_VARIANTS[t].map((v) => `<button type="button" data-doc-trait="${t}" data-v="${v}">${v}</button>`).join("")}</span></div>`,
).join("");
$("doc-traits").addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-doc-trait]");
  if (!b) return;
  const t = b.dataset.docTrait as TraitName;
  if (t === "breed") clearBreedDriven();
  state.pins[t] = b.dataset.v!;
  render();
  toast(`${T().trait[t]}${lang === "fr" ? " : " : ": "}${variantLabel(t, b.dataset.v!)}`);
});

const uniq = (a: readonly string[]) => new Set(a).size;
const perBreed = Object.values(BREEDS).reduce(
  (n, b) => n + uniq(b.coat) * uniq(b.pattern) * uniq(b.eyeColor) * (b.whiskers ? 1 : TRAITS.whiskers),
  0,
);
const looks = perBreed * TRAITS.eyes * TRAITS.mouth * TRAITS.extra;
const combos = looks * EXPRESSIONS.length * STYLES.length;
$("stat-combos").dataset.count = String(Math.round(combos / 1e6));
// spell out where the millions come from, so the big number is never a mystery
const labelCombos = () =>
  ($("stat-combos-why").textContent = T().combosWhy(looks.toLocaleString(lang === "fr" ? "fr-FR" : "en-US"), EXPRESSIONS.length, STYLES.length));

function countUp(el: HTMLElement) {
  const target = Number(el.dataset.count ?? 0);
  const suffix = el.dataset.suffix ?? "";
  if (reduced || !target) return void (el.textContent = `${target}${suffix}`);
  const t0 = performance.now();
  const step = (t: number) => {
    const k = Math.min(1, (t - t0) / 1400);
    el.textContent = `${Math.round(target * (1 - (1 - k) ** 3))}${suffix}`;
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ================= scroll effects =================
document.querySelectorAll(".moods, .breed-grid, .style-grid").forEach((g) => g.classList.add("stagger"));
const io = new IntersectionObserver(
  (entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      const el = en.target as HTMLElement;
      el.classList.add("in");
      el.querySelectorAll<HTMLElement>("[data-count]").forEach(countUp);
      io.unobserve(el);
    }
  },
  { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
);
document.querySelectorAll(".reveal, .stagger, .chat, .wall").forEach((el) => io.observe(el));

// hero visibility (pauses the mood carousel)
new IntersectionObserver(([en]) => (heroVisible = en.isIntersecting)).observe(stage);

// active nav link
const links = [...document.querySelectorAll<HTMLAnchorElement>("#menu a")];
const navIo = new IntersectionObserver(
  (entries) => {
    for (const en of entries)
      if (en.isIntersecting) links.forEach((a) => a.classList.toggle("active", a.hash === `#${en.target.id}`));
  },
  { rootMargin: "-45% 0px -50% 0px" },
);
links.forEach((a) => {
  const s = a.hash ? document.querySelector(a.hash) : null;
  if (s) navIo.observe(s);
});

// progress bar
const progress = $("progress");
const onScroll = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.setProperty("--p", String(max > 0 ? scrollY / max : 0));
};
addEventListener("scroll", onScroll, { passive: true });
onScroll();

// cursor spotlight on cards
document.querySelectorAll<HTMLElement>(".spot").forEach((el) =>
  el.addEventListener("pointermove", (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  }),
);

// mobile menu
const nav = $("nav");
const burger = $("burger");
burger.addEventListener("click", () => burger.setAttribute("aria-expanded", String(nav.classList.toggle("open"))));
$("menu").addEventListener("click", (e) => {
  if (!(e.target as HTMLElement).closest("a")) return;
  nav.classList.remove("open");
  burger.setAttribute("aria-expanded", "false");
});

// ================= theme =================
function applyTheme(t: string) {
  document.documentElement.dataset.theme = t;
  setSceneTheme(t === "dark");
}
$("theme").addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  localStorage.setItem("catobatar:theme", next);
  applyTheme(next);
});

// ================= fun: confetti + magnetic buttons =================
for (const id of ["share", "copy-svg", "dl-svg", "dl-png", "wall-add", "randomize", "shuffle"])
  $(id).addEventListener("click", (e) => burst(e.currentTarget as Element, id === "share" || id === "wall-add" ? 18 : 10));
$("login-form").addEventListener("submit", () => {
  if (loginId.value.trim() && loginPw.value) burst(loginCat, 22);
});
$("expressions").addEventListener("click", (e) => {
  const t = (e.target as HTMLElement).closest(".tile");
  if (t) burst(t, 8);
});
if (!reduced && matchMedia("(pointer: fine)").matches)
  document.querySelectorAll<HTMLElement>(".btn.primary, .cta .btn, #lang, #theme").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.translate = `${((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1)}px`;
    });
    el.addEventListener("pointerleave", () => (el.style.translate = ""));
  });

// ================= language =================
function applyLang() {
  applyStatic();
  $("lang").textContent = lang === "fr" ? "EN" : "FR";
  const kb = document.querySelector<HTMLElement>("[data-suffix=' Ko'], [data-suffix=' KB']");
  if (kb) {
    kb.dataset.suffix = lang === "fr" ? " Ko" : " KB";
    if (kb.textContent && /\d/.test(kb.textContent)) kb.textContent = `${kb.dataset.count}${kb.dataset.suffix}`;
  }
  labelSliders();
  labelEye();
  labelCombos();
  const name = loginId.value.trim();
  hint(name ? T().niceToMeet(variantLabel("breed", describe(name).breed), variantLabel("coat", describe(name).coat)) : T().hiWho);
  heroKey = "";
  loginKey = "";
  lastStyle = ""; // forces chat, wall, ribbon and login to redraw
}
$("lang").addEventListener("click", () => {
  setLang(lang === "fr" ? "en" : "fr");
  applyLang();
  render();
});

// ================= go =================
readUrl();
applyLang();
render();
setZoom(1);
startScene($<HTMLCanvasElement>("scene"), (name) => {
  setName(name);
  toast(T().hereIs(name));
});
applyTheme(document.documentElement.dataset.theme || "light");
