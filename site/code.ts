import type { CatobatarOptions } from "../src/index";

export type Framework = "js" | "react" | "vue";
export const FILES: Record<Framework, string> = { js: "avatar.js", react: "Avatar.tsx", vue: "Avatar.vue" };
export const PMS = { npm: "npm install catobatar", pnpm: "pnpm add catobatar", yarn: "yarn add catobatar", bun: "bun add catobatar" };

const q = (s: string) => JSON.stringify(s);

/** `{ background: "circle", traits: { head: "boxy" } }` → JS object literal, or "" when empty. */
function optionsLiteral(o: CatobatarOptions, indent: string): string {
  const lines: string[] = [];
  if (o.background && o.background !== "none") lines.push(`background: ${q(o.background)}`);
  if (o.expression && o.expression !== "idle") lines.push(`expression: ${q(o.expression)}`);
  if (o.animate) lines.push(`animate: ${q(o.animate)}`);
  if (o.style && o.style !== "kawaii") lines.push(`style: ${q(o.style)}`);
  const pins = Object.entries(o.traits ?? {});
  if (pins.length) lines.push(`traits: { ${pins.map(([k, v]) => `${k}: ${typeof v === "string" ? q(v) : v}`).join(", ")} }`);
  if (!lines.length) return "";
  return `{\n${lines.map((l) => `${indent}  ${l},`).join("\n")}\n${indent}}`;
}

export function snippet(fw: Framework, name: string, o: CatobatarOptions, summary: string): string {
  const inline = !!o.animate; // animation needs inline SVG, not <img>
  const lit = optionsLiteral(o, fw === "js" ? "" : "  ");
  const args = (n: string) => (lit ? `${n}, ${lit}` : n);
  const fn = inline ? "catobatar" : "catobatarUri";
  if (fw === "js")
    return (
      `import { ${fn} } from "catobatar";\n\n// ${summary}\n` +
      (inline ? `el.innerHTML = catobatar(${args(q(name))});` : `img.src = catobatarUri(${args(q(name))});`)
    );
  if (fw === "react")
    return (
      `import { ${fn} } from "catobatar";\n\n// ${summary}\nexport function Avatar({ name = ${q(name)} }) {\n` +
      (inline
        ? `  const svg = catobatar(${args("name")});\n  return <span dangerouslySetInnerHTML={{ __html: svg }} />;\n}`
        : `  const src = catobatarUri(${args("name")});\n  return <img src={src} alt={name} width={48} height={48} />;\n}`)
    );
  return (
    `<script setup>\nimport { computed } from "vue";\nimport { ${fn} } from "catobatar";\n\n// ${summary}\n` +
    `const props = defineProps({ name: { type: String, default: ${q(name)} } });\n` +
    `const out = computed(() => ${fn}(${args("props.name")}));\n</script>\n\n<template>\n` +
    (inline ? `  <span v-html="out" />\n</template>` : `  <img :src="out" :alt="name" width="48" height="48" />\n</template>`)
  );
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Tiny syntax highlighter: comments, strings, keywords, numbers, tags. */
export function highlight(code: string): string {
  const re =
    /(\/\/[^\n]*)|("(?:[^"\\]|\\.)*")|\b(import|from|export|function|return|const|default)\b|\b(\d+(?:\.\d+)?)\b|(<\/?[A-Za-z][\w-]*|\/?>)/g;
  let out = "";
  let last = 0;
  for (let m: RegExpExecArray | null; (m = re.exec(code)); ) {
    out += esc(code.slice(last, m.index));
    const cls = m[1] ? "c" : m[2] ? "s" : m[3] ? "k" : m[4] ? "n" : "t";
    out += `<span class="tk-${cls}">${esc(m[0])}</span>`;
    last = re.lastIndex;
  }
  return out + esc(code.slice(last));
}
