import { expect, it } from "vitest";
import { catobatar, EXPRESSIONS } from "../src/index";
import { fnv1a } from "../src/hash";

// Any change in rendering breaks this on purpose: it is a major-version change.
const NAMES = [
  ...Array.from({ length: 190 }, (_, i) => `golden-${i}`),
  "", "alice", "bob@example.com", "🐱", "Zoë", "名前", "Ελένη", "o'neil", "a b c", "x".repeat(300),
];

it("renders stay byte-identical (hash digest of 200 cats x every expression)", () => {
  const digest = Object.fromEntries(
    NAMES.map((n) => [n.slice(0, 40), EXPRESSIONS.map((e) => fnv1a(catobatar(n, { expression: e })).toString(36)).join(" ")]),
  );
  expect(digest).toMatchSnapshot();
});

it("full SVG of reference cats", () => {
  for (const n of ["alice", "bob@example.com", "🐱"]) expect(catobatar(n)).toMatchSnapshot(n);
});
