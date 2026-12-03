# Contributing to catobatar

Thanks for wanting to help! 🐾 Bug reports, ideas, new moods, new breeds, docs fixes: everything is welcome.

## Getting started

You need **Node 22.12+** (24 recommended). Or just Docker.

```sh
git clone https://github.com/astronaute-cloud/catobatar.git
cd catobatar
npm install
npm run site        # demo site with live reload → http://localhost:3002
```

<details>
<summary>With Docker instead (no Node on your machine)</summary>

```sh
docker compose build
docker compose run --rm dev npm install
docker compose run --rm --service-ports dev npm run site
```

Prefix any command below with `docker compose run --rm dev`.
</details>

## Useful commands

| Command | What it does |
|---|---|
| `npm test` | Runs the test suite (Vitest). |
| `npm run test:watch` | Same, in watch mode. |
| `npm run typecheck` | Type-checks the library and the site. |
| `npm run build` | Builds `dist/` (types + minified ESM bundle). |
| `npm run size` | Prints the gzipped bundle size. Fails above 8 KiB. |
| `npm run site` | Serves the demo site on port 3002. |
| `npm run readme:art` | Regenerates the images in `docs/` used by the README. |

## Project layout

```
src/
  index.ts     public API: catobatar(), catobatarUri(), describe()
  hash.ts      normalisation, FNV-1a, mulberry32
  traits.ts    trait variants, breeds, trait resolution
  palette.ts   coats, eye colours, backgrounds, contrast
  render.ts    the SVG drawing of every part and expression
tests/         unit, variety, contrast and golden (snapshot) tests
site/          the demo site (editor, gallery, Three.js landing)
scripts/       size check, README image generator
docs/          API reference and README images
```

## Rules of the house

1. **Determinism is sacred.** The same name must give the same SVG. Never use `Math.random`, `Date` or anything environment-dependent in `src/`.
2. **Zero runtime dependencies.** The library must stay a single small file.
3. **Size budget.** The minified bundle must stay under 8 KiB gzipped (`npm run size`).
4. **Original art only.** Do not copy drawings from existing characters or other avatar libraries.
5. **Golden tests.** `tests/golden.test.ts` locks the exact output. If your change makes it fail, that change alters existing avatars: it is a **breaking change** and needs to be discussed in an issue first. New variants must be added at the **end** of their list.

## Adding things

- **A new mood**: add it to `EXPRESSIONS` in `src/render.ts` (at the end), draw its eyes/mouth/extras, add the label in `site/i18n.ts` (FR + EN). Moods are opt-in, so this is not a breaking change. The golden snapshot lists every mood, so update it with `npx vitest run -u` and check in the diff that only the new mood was added.
- **A new breed or trait variant**: changes which cat a name gets, so it is a breaking change. Open an issue first.
- **Site changes**: all visible text lives in `site/i18n.ts` (French and English).

## Pull requests

1. Fork, create a branch (`feat/shy-blush`, `fix/sphynx-ears`…).
2. Make sure `npm run typecheck && npm test && npm run build && npm run size` passes.
3. If the README images should change, run `npm run readme:art`.
4. Open the PR with a screenshot when it changes how cats look. We love screenshots.

We follow [Conventional Commits](https://www.conventionalcommits.org/) loosely (`feat:`, `fix:`, `docs:`…). Be kind: see the [Code of Conduct](CODE_OF_CONDUCT.md).
