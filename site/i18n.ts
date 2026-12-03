import type { Expression, Style, TraitName } from "../src/index";

export type Lang = "fr" | "en";
const KEY = "catobatar:lang";

function initial(): Lang {
  const q = new URLSearchParams(location.search).get("lang");
  if (q === "fr" || q === "en") return q;
  try {
    const s = localStorage.getItem(KEY);
    if (s === "fr" || s === "en") return s;
  } catch {}
  return navigator.language.toLowerCase().startsWith("fr") ? "fr" : "en";
}

export let lang: Lang = initial();
export function setLang(l: Lang) {
  lang = l;
  try {
    localStorage.setItem(KEY, l);
  } catch {}
  applyStatic();
}

// ================= labels used by main.ts =================
type Chat = [string, string, string, Expression?][];
interface Dict {
  mood: Record<Expression, string>;
  trait: Record<TraitName, string>;
  variant: Record<TraitName, string[]>;
  breedTxt: string[];
  styleTxt: Record<Style, string>;
  backgrounds: readonly (readonly ["none" | "circle" | "square" | "squircle", string])[];
  animations: readonly (readonly ["" | "hover" | "always", string])[];
  chat: Chat;
  copied: string; copyFail: string; linkCopied: string; svgCopied: string;
  catOf: (n: string) => string;
  guest: string;
  pin: (t: string) => string;
  unpin: (t: string) => string;
  prev: string;
  next: string;
  locked: string;
  fromName: string;
  auto: string;
  breedPinned: (b: string) => string;
  breedAuto: string;
  onWall: (n: string) => string;
  hereIs: (n: string) => string;
  combosWhy: (looks: string, moods: number, styles: number) => string;
  typing: (n: string) => string;
  hiWho: string;
  niceToMeet: (breed: string, coat: string) => string;
  noPeek: string;
  onlyDots: string;
  reopen: string;
  showPw: string;
  hidePw: string;
  needId: string;
  needPw: string;
  welcome: (n: string) => string;
}

const fr: Dict = {
  mood: {
    idle: "neutre", happy: "content", sleepy: "endormi", surprised: "surpris", mad: "fâché", sad: "triste",
    love: "amoureux", wink: "clin d'œil", excited: "excité", dizzy: "étourdi", crying: "en larmes", cool: "cool",
    shy: "timide", smug: "malicieux", kiss: "bisou", confused: "perplexe", scared: "effrayé", yummy: "miam", hide: "cache-yeux",
  },
  trait: {
    breed: "Race", head: "Tête", ears: "Oreilles", coat: "Pelage", pattern: "Motif", eyes: "Yeux", eyeColor: "Iris",
    mouth: "Bouche", whiskers: "Moustaches", extra: "Bonus", bg: "Fond",
  },
  variant: {
    breed: ["européen", "persan", "siamois", "maine coon", "scottish fold", "sphynx", "british", "bengal"],
    head: ["ronde", "large", "mochi", "carrée", "fine"],
    ears: ["pointues", "petites", "grandes", "à plumets", "pliées", "tombante"],
    coat: ["blanc", "crème", "roux", "gris", "noir", "chocolat", "lilas", "doré", "peau nue", "seal point", "blue point"],
    pattern: ["uni", "tigré", "smoking", "calico", "masque", "rosettes", "plis"],
    eyes: ["points", "rieurs", "brillants", "paisibles", "iris"],
    eyeColor: ["bleus", "verts", "ambre", "cuivre", "vairons"],
    mouth: ["ω", "ouverte", "petite", "langue"],
    whiskers: ["aucune", "2", "3"],
    extra: ["aucun", "nœud", "fleur", "cœurs", "étincelles", "grelot"],
    bg: ["rose", "ciel", "menthe", "beurre", "lavande", "pêche", "aqua", "nuage"],
  },
  breedTxt: [
    "Le chat de gouttière : tigré, smoking ou calico.",
    "Tête large, petites oreilles, joues en fourrure.",
    "Masque et oreilles foncés, yeux bleus.",
    "Plumets aux oreilles, collerette, tête carrée.",
    "Oreilles pliées, bouille toute ronde.",
    "Peau nue, plis sur le front, grandes oreilles.",
    "Tête mochi, gris, lilas ou crème, yeux cuivre.",
    "Doré et tacheté de rosettes.",
  ],
  styleTxt: {
    kawaii: "Volume doux, contour fin et chaud, joues floues.",
    sticker: "Bord blanc épais et ombre portée, façon autocollant.",
    minimal: "Aplats nets, sans contour ni dégradé.",
  },
  backgrounds: [["none", "aucun"], ["circle", "cercle"], ["square", "carré"], ["squircle", "squircle"]],
  animations: [["", "aucune"], ["hover", "survol"], ["always", "toujours"]],
  chat: [
    ["léa", "9:41", "j'ai branché catobatar sur les profils", "excited"],
    ["léa", "9:41", "plus besoin de photo, chacun a son chat"],
    ["tom", "9:42", "le mien a un nœud, je valide", "cool"],
    ["inès", "9:43", "et il change jamais ? même si je me reconnecte ailleurs ?", "confused"],
    ["léa", "9:43", "jamais. même pseudo, même chat, sur n'importe quel appareil", "happy"],
    ["hugo", "9:44", "j'ai tapé mon mail pro, j'ai eu un chat qui fait un clin d'œil", "wink"],
  ],
  copied: "Copié ✓", copyFail: "Copie impossible", linkCopied: "Lien copié ✓", svgCopied: "SVG copié ✓",
  catOf: (n) => `Chat de ${n}`,
  guest: "invité",
  pin: (t) => `Figer ${t}`,
  unpin: (t) => `Libérer ${t}`,
  prev: "Précédent",
  next: "Suivant",
  locked: "figé",
  fromName: "tiré du nom",
  auto: "auto",
  breedPinned: (b) => `Race figée : ${b}`,
  breedAuto: "Race : auto",
  onWall: (n) => `${n} est sur le mur`,
  hereIs: (n) => `Voici ${n}`,
  combosWhy: (looks, moods, styles) => `${looks} têtes différentes × ${moods} humeurs × ${styles} styles`,
  typing: (n) => `${n} écrit…`,
  hiWho: "Salut ! Dis-moi qui tu es.",
  niceToMeet: (breed, coat) => `Enchanté ! Toi, tu es un ${breed} ${coat}.`,
  noPeek: "Je ne regarde pas, promis !",
  onlyDots: "Je ne vois que des points, vas-y.",
  reopen: "C'est bon, je peux rouvrir les yeux ?",
  showPw: "Afficher le mot de passe",
  hidePw: "Masquer le mot de passe",
  needId: "Euh… il me faut un pseudo !",
  needPw: "Et le mot de passe ?",
  welcome: (n) => `Bienvenue ${n} ! (c'était une démo)`,
};

const en: Dict = {
  mood: {
    idle: "neutral", happy: "happy", sleepy: "sleepy", surprised: "surprised", mad: "mad", sad: "sad",
    love: "in love", wink: "wink", excited: "excited", dizzy: "dizzy", crying: "crying", cool: "cool",
    shy: "shy", smug: "smug", kiss: "kiss", confused: "confused", scared: "scared", yummy: "yummy", hide: "peekaboo",
  },
  trait: {
    breed: "Breed", head: "Head", ears: "Ears", coat: "Coat", pattern: "Pattern", eyes: "Eyes", eyeColor: "Iris",
    mouth: "Mouth", whiskers: "Whiskers", extra: "Extra", bg: "Background",
  },
  variant: {
    breed: ["european", "persian", "siamese", "maine coon", "scottish fold", "sphynx", "british", "bengal"],
    head: ["round", "wide", "mochi", "square", "slim"],
    ears: ["pointy", "small", "big", "tufted", "folded", "droopy"],
    coat: ["white", "cream", "ginger", "grey", "black", "chocolate", "lilac", "golden", "hairless", "seal point", "blue point"],
    pattern: ["solid", "tabby", "tuxedo", "calico", "mask", "rosettes", "wrinkles"],
    eyes: ["dots", "smiling", "shiny", "calm", "iris"],
    eyeColor: ["blue", "green", "amber", "copper", "odd"],
    mouth: ["ω", "open", "small", "tongue"],
    whiskers: ["none", "2", "3"],
    extra: ["none", "bow", "flower", "hearts", "sparkles", "bell"],
    bg: ["pink", "sky", "mint", "butter", "lavender", "peach", "aqua", "cloud"],
  },
  breedTxt: [
    "The alley cat: tabby, tuxedo or calico.",
    "Wide head, small ears, fluffy cheeks.",
    "Dark mask and ears, blue eyes.",
    "Ear tufts, a ruff, a square head.",
    "Folded ears, a perfectly round face.",
    "Hairless, a wrinkled brow, big ears.",
    "Mochi head, grey, lilac or cream, copper eyes.",
    "Golden and spotted with rosettes.",
  ],
  styleTxt: {
    kawaii: "Soft volume, thin warm outline, blurry cheeks.",
    sticker: "Thick white border and drop shadow, like a sticker.",
    minimal: "Clean flat colors, no outline, no gradient.",
  },
  backgrounds: [["none", "none"], ["circle", "circle"], ["square", "square"], ["squircle", "squircle"]],
  animations: [["", "none"], ["hover", "hover"], ["always", "always"]],
  chat: [
    ["léa", "9:41", "just plugged catobatar into the profiles", "excited"],
    ["léa", "9:41", "no more photos needed, everyone gets a cat"],
    ["tom", "9:42", "mine has a bow, approved", "cool"],
    ["inès", "9:43", "and it never changes? even if I log in somewhere else?", "confused"],
    ["léa", "9:43", "never. same username, same cat, on any device", "happy"],
    ["hugo", "9:44", "typed my work email, got a cat that winks", "wink"],
  ],
  copied: "Copied ✓", copyFail: "Couldn't copy", linkCopied: "Link copied ✓", svgCopied: "SVG copied ✓",
  catOf: (n) => `${n}'s cat`,
  guest: "guest",
  pin: (t) => `Lock ${t}`,
  unpin: (t) => `Unlock ${t}`,
  prev: "Previous",
  next: "Next",
  locked: "locked",
  fromName: "from the name",
  auto: "auto",
  breedPinned: (b) => `Breed locked: ${b}`,
  breedAuto: "Breed: auto",
  onWall: (n) => `${n} is on the wall`,
  hereIs: (n) => `Meet ${n}`,
  combosWhy: (looks, moods, styles) => `${looks} different faces × ${moods} moods × ${styles} styles`,
  typing: (n) => `${n} is typing…`,
  hiWho: "Hi! Tell me who you are.",
  niceToMeet: (breed, coat) => `Nice to meet you! You're a ${coat} ${breed}.`,
  noPeek: "I'm not looking, promise!",
  onlyDots: "All I see is dots, go ahead.",
  reopen: "All good, can I open my eyes now?",
  showPw: "Show password",
  hidePw: "Hide password",
  needId: "Um… I need a username!",
  needPw: "And the password?",
  welcome: (n) => `Welcome ${n}! (this was a demo)`,
};

export const T = (): Dict => (lang === "fr" ? fr : en);

// ================= static page text =================
// index.html is written in French. Elements carry data-i18n (text), data-i18n-html (markup)
// or data-i18n-attr="attr:key;…". The French original is read from the page itself.
const STATIC_EN: Record<string, string> = {
  "meta.title": "catobatar — a cute cat head for every name",
  "meta.desc": "Deterministic cute cat avatars from any text: 8 breeds, 3 styles, 19 moods. SVG, zero dependencies.",
  "nav.editor": "Editor", "nav.moods": "Moods", "nav.breeds": "Breeds", "nav.examples": "Examples", "nav.wall": "The wall", "nav.docs": "Docs", "nav.star": "Star on GitHub",
  "a.theme": "Toggle theme", "a.lang": "Passer en français", "a.menu": "Menu",
  "hero.pill": '<span class="dot"></span>19 moods · 8 breeds · 3 styles',
  "hero.ring": "✦ 19 moods ✦ 8 breeds ✦ 3 styles ✦ 0 dependencies ✦ 100% SVG ",
  "hero.tagline": "A cute cat head, unique and stable, for every name, email or username. Pure SVG, zero dependencies.",
  "hero.find": "Find your cat",
  "a.random": "A random name",
  "hero.cta": 'Customize my cat <span aria-hidden="true">→</span>',
  "a.scroll": "Scroll", "a.ribbon": "Parade of cats",
  "stats.gz": "gzipped, all included", "stats.dep": "dependencies", "stats.cats": "possible cats", "stats.moods": "moods", "stats.breeds": "breeds",
  "ed.eyebrow": "01 · Editor", "ed.h": "Shape your cat", "ed.p": "Every setting lives in the URL: copy the link, your cat follows.",
  "ed.copy": "Copy", "ed.share": "Share", "ed.name": "Name", "ed.random": "Random", "ed.reset": "Reset",
  "ed.style": "Style", "ed.breed": "Breed", "ed.mood": "Mood", "ed.bg": "Background", "ed.anim": "Animation",
  "ed.traitsT": "Traits",
  "ed.traitsP": "The arrows change a value and lock it. The padlock frees it.",
  "mo.eyebrow": "02 · Moods", "mo.h": "19 moods, one cat",
  "mo.p": "The <code>expression</code> option changes the eyes, the mouth and the little signs around them. Click to try one.",
  "br.eyebrow": "03 · Breeds", "br.h": "Eight breeds, each with its own face",
  "br.p": "Ears, head, coats, patterns and eyes come from the breed. Click to lock it.",
  "st.eyebrow": "04 · Styles", "st.h": "Three drawing styles", "st.p": "Same cat, same name: only the line changes.",
  "in.eyebrow": "05 · Integration", "in.h": "Up and running in thirty seconds",
  "in.p": "One call per person: the username does the rest. The same username always gives the same cat, on every device.",
  "a.pm": "Package manager", "a.copycmd": "Copy the command", "in.config": "your config", "a.copycode": "Copy the code",
  "ch.eyebrow": "06 · In context", "ch.h": "Every member has their own face",
  "ch.p": "The one you meet in a thread, you recognize in the sidebar. No more photo uploads, no more grey initials.",
  "a.chat": "Messaging example", "ch.chan": "# general",
  "ex.eyebrow": "07 · Examples", "ex.h": "A cat with character",
  "ex.p": "With the <code>look</code> option, the cat looks wherever you want. Type your username: it reads along. Show your password: it covers its eyes.",
  "lg.h": "Sign in", "lg.id": "Email or username", "lg.pw": "Password", "lg.ph": "you@example.com",
  "lg.submit": "Sign in", "lg.note": "Demo: nothing is sent, nothing is stored.",
  "wa.eyebrow": "08 · The wall", "wa.h": "The wall of cats", "wa.p": "Every cat is someone's name, and nobody picked their color.",
  "wa.add": "Leave my cat", "a.zoomout": "Zoom out", "a.zoomin": "Zoom in",
  "do.eyebrow": "09 · Docs", "do.h": "The whole API on one page", "do.fn": "Functions", "do.opts": "Options", "do.traits": "Traits",
  "do.f1": "Returns the SVG as a string, ready to drop into the DOM.",
  "do.f2": "Returns a data: URI, ready for <img src>.",
  "do.f3": "Tells you which traits a name gives, without drawing anything.",
  "do.size": "Width and height in px. Without it, CSS decides.",
  "do.style": "The drawing style.",
  "do.expr": "The cat's mood.",
  "do.bg": "The shape of the background.",
  "do.bgc": "CSS background color. Without it, a pastel taken from the name.",
  "do.anim": "Eye blink and an ear twitch.",
  "do.traits.d": 'Locks a trait by name (<code>{ breed: "persian" }</code>) or by a position between 0 and 1.',
  "do.look": "<code>[x, y]</code> between −1 and 1: where the cat looks. The <code>cb-g</code> and <code>cb-f</code> classes let you animate it in CSS.",
  "do.norm": "NFC, trimmed and lowercased before hashing. On by default.",
  "do.title": "Adds a <code>&lt;title&gt;</code> for screen readers.",
  "do.traits.p": "The values <code>traits</code> accepts. Click a value to try it in the editor.",
  "ft.p": "MIT license. Every cat on this page was drawn in your browser.",
};

const original = new Map<string, string>();
function tr(key: string, fallback: string): string {
  if (!original.has(key)) original.set(key, fallback);
  return lang === "en" ? (STATIC_EN[key] ?? original.get(key)!) : original.get(key)!;
}

export function applyStatic() {
  document.documentElement.lang = lang;
  document.querySelectorAll<HTMLElement>("[data-i18n]").forEach((el) => {
    el.textContent = tr(el.dataset.i18n!, el.textContent ?? "");
  });
  document.querySelectorAll<HTMLElement>("[data-i18n-html]").forEach((el) => {
    el.innerHTML = tr(el.dataset.i18nHtml!, el.innerHTML);
  });
  document.querySelectorAll<HTMLElement>("[data-i18n-attr]").forEach((el) => {
    for (const pair of el.dataset.i18nAttr!.split(";")) {
      const [attr, key] = pair.split(":");
      el.setAttribute(attr, tr(key, el.getAttribute(attr) ?? ""));
    }
  });
  document.title = tr("meta.title", document.title);
  const desc = document.querySelector<HTMLMetaElement>('meta[name="description"]');
  if (desc) desc.content = tr("meta.desc", desc.content);
}
