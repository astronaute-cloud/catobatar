// Generates the images used by the README (docs/*.svg) with the library itself.
// Run with `npm run readme:art` (builds dist/ first).
import { mkdirSync, writeFileSync } from "node:fs";
import { catobatar, EXPRESSIONS, STYLES, TRAIT_VARIANTS } from "../dist/catobatar.js";

const out = new URL("../docs/", import.meta.url);
mkdirSync(out, { recursive: true });

const LABEL = "#8a80a0"; // readable on GitHub light and dark themes
const FONT = "ui-rounded, 'SF Pro Rounded', system-ui, -apple-system, 'Segoe UI', sans-serif";

/** Places a cat SVG at (x, y) with the given size, as a nested <svg>. */
const place = (svg, x, y, size) =>
  svg.replace("<svg ", `<svg x="${x}" y="${y}" width="${size}" height="${size}" `);

const label = (text, x, y, size = 15) =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-family="${FONT}" font-size="${size}" font-weight="600" fill="${LABEL}">${text}</text>`;

const doc = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>\n`;

function write(name, svg) {
  writeFileSync(new URL(name, out), svg);
  console.log(`docs/${name}: ${(svg.length / 1024).toFixed(1)} KiB`);
}

// --- banner: two rows of different cats, animated ---
{
  const names = [
    "mochi", "luna", "pixel", "caramel", "felix", "sushi", "plume", "boba", "tigrou", "neko", "biscuit", "praline",
    "alice", "bob", "carol", "dave", "erin", "frank", "grace", "heidi", "ivan", "judy", "mallory", "oscar",
  ];
  const cell = 100, gap = 8, cols = 12;
  const body = names
    .map((n, i) => {
      const x = (i % cols) * (cell + gap) + (Math.floor(i / cols) % 2 ? cell / 2 : 0);
      const y = Math.floor(i / cols) * (cell + gap);
      const expression = EXPRESSIONS[(i * 7) % EXPRESSIONS.length];
      return place(catobatar(n, { background: "squircle", expression, animate: "always" }), x, y, cell);
    })
    .join("");
  write("banner.svg", doc(cols * (cell + gap) + cell / 2, 2 * cell + gap, body));
}

// --- moods: one cat, every expression ---
{
  const cell = 96, cols = 10, rowH = cell + 34;
  const body = EXPRESSIONS.map((e, i) => {
    const x = (i % cols) * (cell + 12);
    const y = Math.floor(i / cols) * rowH;
    return place(catobatar("mochi", { expression: e, background: "circle" }), x, y, cell) + label(e, x + cell / 2, y + cell + 22);
  }).join("");
  write("moods.svg", doc(cols * (cell + 12) - 12, 2 * rowH, body));
}

// --- breeds: same name, every breed ---
{
  const cell = 120, gap = 20;
  const body = TRAIT_VARIANTS.breed.map((b, i) => {
    const x = i * (cell + gap);
    return place(catobatar("whiskers", { traits: { breed: b }, background: "squircle" }), x, 0, cell) + label(b, x + cell / 2, cell + 26, 16);
  }).join("");
  write("breeds.svg", doc(8 * (cell + gap) - gap, cell + 40, body));
}

// --- styles: same cat, three drawing styles ---
{
  const cell = 180, gap = 40;
  const body = STYLES.map((s, i) => {
    const x = i * (cell + gap);
    return place(catobatar("alice", { style: s, expression: "happy", traits: { breed: "european", coat: "ginger", pattern: "tabby" } }), x, 0, cell) + label(`style: "${s}"`, x + cell / 2, cell + 30, 17);
  }).join("");
  write("styles.svg", doc(3 * (cell + gap) - gap, cell + 44, body));
}
