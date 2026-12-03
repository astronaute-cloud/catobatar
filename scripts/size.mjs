import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
const buf = readFileSync(new URL("../dist/catobatar.js", import.meta.url));
const gz = gzipSync(buf, { level: 9 }).length;
console.log(`dist/catobatar.js: ${buf.length} B minified, ${gz} B gzipped (${(gz / 1024).toFixed(2)} KiB)`);
if (gz > 8 * 1024) { console.error("Budget dépassé : > 8 KiB gzippé"); process.exit(1); }
