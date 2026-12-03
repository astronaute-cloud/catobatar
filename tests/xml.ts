/** Minimal well-formedness check: balanced tags, quoted attributes, no NaN/undefined. */
export function assertWellFormed(svg: string): void {
  if (/NaN|undefined|Infinity/.test(svg)) throw new Error("bad number in SVG");
  const stack: string[] = [];
  const re = /<(\/?)([a-zA-Z]+)((?:\s+[a-zA-Z0-9:-]+="[^"<]*")*)\s*(\/?)>|<|>/g;
  let m: RegExpExecArray | null;
  let inStyle = false;
  let last = 0;
  while ((m = re.exec(svg))) {
    if (inStyle && !(m[1] && m[2] === "style")) continue;
    if (!m[2]) throw new Error(`stray "${m[0]}" at ${m.index}: ${svg.slice(m.index - 20, m.index + 20)}`);
    const text = svg.slice(last, m.index);
    if (!inStyle && text.trim() && stack.at(-1) !== "title") throw new Error(`stray text "${text}"`);
    last = re.lastIndex;
    const attrs = [...(m[3] ?? "").matchAll(/([a-zA-Z0-9:-]+)=/g)].map((a) => a[1]);
    if (new Set(attrs).size !== attrs.length) throw new Error(`duplicate attribute in <${m[2]}${m[3]}>`);
    if (m[1]) {
      const open = stack.pop();
      if (open !== m[2]) throw new Error(`</${m[2]}> closes <${open}>`);
      if (m[2] === "style") inStyle = false;
    } else if (!m[4]) {
      stack.push(m[2]);
      if (m[2] === "style") inStyle = true;
    }
  }
  if (stack.length) throw new Error(`unclosed <${stack.join("><")}>`);
}
