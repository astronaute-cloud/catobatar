# API reference

Everything is exported from the package root:

```ts
import {
  catobatar, catobatarUri, describe, resolveTraits,
  EXPRESSIONS, STYLES, TRAIT_NAMES, TRAIT_VARIANTS, TRAITS, BREEDS,
} from "catobatar";
import type {
  CatobatarOptions, Background, Expression, Style, Breed,
  TraitName, TraitVariant, TraitPins, Traits,
} from "catobatar";
```

## Functions

### `catobatar(name, options?)`

```ts
function catobatar(name: string, options?: CatobatarOptions): string;
```

Returns the avatar as an SVG string with `viewBox="0 0 100 100"`. Nothing in the output depends on the environment: the same arguments give byte-identical output in every runtime.

- Without `size`, the SVG has no `width`/`height`, so it fills its container. Give the container a size in CSS.
- Without `title`, the SVG gets `aria-hidden="true"` (decorative). With `title`, it gets `role="img"` and a `<title>`.
- With `animate`, the SVG carries a small `<style>` block. Animations only run when the SVG is inline (`innerHTML`) or loaded as an image that the browser animates (`<img>` animates CSS in SVG too, but `:hover` does not reach inside an `<img>`, so use `"always"` there).

### `catobatarUri(name, options?)`

```ts
function catobatarUri(name: string, options?: CatobatarOptions): string;
```

Same as `catobatar()`, encoded as `data:image/svg+xml;charset=utf-8,…`. Use it in `<img src>`, CSS `background-image`, or anywhere a URL is expected.

### `describe(name, options?)`

```ts
function describe(
  name: string,
  options?: Pick<CatobatarOptions, "traits" | "normalize">,
): { [T in TraitName]: TraitVariant<T> };
```

Returns the variant name of every trait for `name`, without drawing anything:

```ts
describe("alice");
// { breed: "scottish-fold", head: "round", ears: "folded", coat: "white", pattern: "plain",
//   eyes: "calm", eyeColor: "blue", mouth: "tongue", whiskers: "none", extra: "hearts", bg: "lavender" }
```

Pass the same `traits` you give `catobatar()` to describe a cat with locked traits.

### `resolveTraits(seed, pins?)`

```ts
function resolveTraits(seed: string, pins?: TraitPins): Traits;
```

Low-level: returns the variant **index** of every trait for an already-normalised seed. Most apps want `describe()` instead.

## Options

```ts
interface CatobatarOptions {
  size?: number;
  background?: "none" | "circle" | "square" | "squircle";
  backgroundColor?: string;
  traits?: TraitPins;
  normalize?: boolean;
  title?: string;
  expression?: Expression;
  style?: "kawaii" | "sticker" | "minimal";
  animate?: "hover" | "always";
  look?: [number, number];
}
```

| Option | Default | Notes |
|---|---|---|
| `size` | — | Positive number of px. Ignored if `<= 0`. |
| `background` | `"none"` | `squircle` is a rounded square. |
| `backgroundColor` | pastel from the `bg` trait | Any CSS colour string. It is XML-escaped. |
| `traits` | `{}` | See *Locking traits*. |
| `normalize` | `true` | `name.normalize("NFC").trim().toLowerCase()` before hashing. Set `false` for case-sensitive ids. |
| `title` | — | XML-escaped. |
| `expression` | `"idle"` | Unknown values fall back to `"idle"`. |
| `style` | `"kawaii"` | Unknown values fall back to `"kawaii"`. Never derived from the name. |
| `animate` | — | Blink + ear twitch. Disabled under `prefers-reduced-motion: reduce`. |
| `look` | `[0, 0]` | `[1, 0]` looks right, `[0, 1]` looks down. Values are clamped to `[-1, 1]`. |

## Locking traits

`TraitPins` maps any trait to either a **variant name** or a **position in `[0, 1]`**:

```ts
type TraitPins = { [T in TraitName]?: TraitVariant<T> | number };

catobatar("alice", { traits: { breed: "bengal" } });     // by name
catobatar("alice", { traits: { coat: 0, extra: 1 } });   // by position: first coat, last extra
```

Rules:

1. The **breed** is resolved first (locked or from the name).
2. Each other trait is: the locked value if any, otherwise the breed's fixed value (e.g. a siamese always has `big` ears), otherwise a pick from the breed's list, otherwise a pick from all variants.
3. A locked trait always wins over the breed. `{ breed: "sphynx", coat: "ginger" }` is a ginger sphynx.
4. An unknown variant name or a number outside `[0, 1]` is ignored (the trait comes from the name).

## Constants

| Export | Type | Content |
|---|---|---|
| `EXPRESSIONS` | `readonly Expression[]` | The 19 moods, in order. |
| `STYLES` | `readonly Style[]` | `["kawaii", "sticker", "minimal"]` |
| `TRAIT_NAMES` | `TraitName[]` | `["breed", "head", "ears", "coat", "pattern", "eyes", "eyeColor", "mouth", "whiskers", "extra", "bg"]` |
| `TRAIT_VARIANTS` | `{ [T in TraitName]: readonly string[] }` | Variant names per trait (table below). |
| `TRAITS` | `Record<TraitName, number>` | Number of variants per trait. |
| `BREEDS` | `Record<Breed, BreedSpec>` | What each breed allows: head, ears, coats, patterns, eye colours. |

### Variants

| Trait | Variants (index order) |
|---|---|
| `breed` | european, persian, siamese, maine-coon, scottish-fold, sphynx, british, bengal |
| `head` | round, wide, mochi, boxy, slim |
| `ears` | pointy, small, big, tufted, folded, flop |
| `coat` | white, cream, ginger, gray, black, chocolate, lilac, golden, skin, seal-point, blue-point |
| `pattern` | plain, tabby, tuxedo, calico, colorpoint, spots, wrinkles |
| `eyes` | dot, happy, shiny, calm, iris |
| `eyeColor` | blue, green, amber, copper, odd |
| `mouth` | omega, open, tiny, tongue |
| `whiskers` | none, two, three |
| `extra` | none, bow, flower, hearts, sparkles, bell |
| `bg` | rose, sky, mint, butter, lavender, peach, aqua, cloud |

### Breeds

| Breed | Head | Ears | Coats | Patterns | Eye colours |
|---|---|---|---|---|---|
| `european` | round | pointy | white, cream, ginger, gray, black, chocolate | plain, tabby, tuxedo, calico | green, amber, blue, odd |
| `persian` | wide | small | white, cream, gray, lilac, ginger | plain | copper, blue, green |
| `siamese` | slim | big | seal-point, blue-point | colorpoint | blue |
| `maine-coon` | boxy | tufted | ginger, chocolate, gray, cream | tabby, plain, tuxedo | green, amber, copper |
| `scottish-fold` | round | folded | gray, cream, white, ginger, lilac | plain, tabby | amber, copper, blue |
| `sphynx` | slim | big | skin | wrinkles | green, blue, amber, odd (no whiskers) |
| `british` | mochi | small | gray, lilac, cream | plain | copper, amber |
| `bengal` | round | pointy | golden | spots | green, amber |

### Expressions

`idle`, `happy`, `sleepy`, `surprised`, `mad`, `sad`, `love`, `wink`, `excited`, `dizzy`, `crying`, `cool`, `shy`, `smug`, `kiss`, `confused`, `scared`, `yummy`, `hide`.

## SVG structure

Useful if you want to style or animate the output yourself:

| Selector | What it is |
|---|---|
| `.cb-g` | Group of the eyes (moved by `look`). |
| `.cb-f` | Group of the nose and mouth (moved by `look`, less than the eyes). |
| `.cb-e` | Each eye (blinks with `animate`). |
| `.cb-r` | Right ear (twitches with `animate`). |

Gradient and clip ids are derived from the resolved look (`cb…`), so several different cats can live on the same page without clashing.

## Versioning

- **Patch / minor**: bug fixes, new options, new moods or styles that are opt-in. Existing avatars stay byte-identical.
- **Major**: anything that changes an existing avatar (a new trait variant in the hashed range, a drawing change, a hash change).

Variant lists are append-only within a major version.
