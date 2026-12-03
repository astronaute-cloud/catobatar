<div align="center">

<img src="docs/banner.svg" alt="Une grille d'avatars de chats générés par catobatar" width="100%">

# catobatar

**Une tête de chat kawaii, unique et stable, pour chaque nom, e-mail ou pseudo.**<br>
Même texte, même chat, pour toujours. Du SVG pur. Zéro dépendance. ~7&nbsp;Ko gzippé.

[![npm](https://img.shields.io/npm/v/catobatar?color=7a4dff&label=npm)](https://www.npmjs.com/package/catobatar)
[![taille](https://img.shields.io/bundlejs/size/catobatar?color=ff4f8b)](https://bundlejs.com/?q=catobatar)
[![licence](https://img.shields.io/npm/l/catobatar?color=2fa8ff)](LICENSE)

**[Démo et éditeur en ligne →](https://astronaute-cloud.github.io/catobatar/)** · [Référence de l'API](docs/API.md) · [English](README.md)

</div>

---

```ts
import { catobatar } from "catobatar";

document.querySelector("#avatar").innerHTML = catobatar("alice@example.com");
```

C'est tout. Pas de clé d'API, pas d'appel réseau, pas d'images à héberger. Chaque utilisateur de ton appli a un avatar par défaut mignon et reconnaissable, au lieu d'initiales grises.

## ✨ Points forts

- 🐱 **Déterministe** : le même nom donne toujours le même chat, sur tous les appareils, côté serveur comme navigateur.
- 🎨 **Varié** : 8 races, 11 pelages, 7 motifs, 5 formes d'yeux, des accessoires… environ 68 000 chats, 3,9 millions avec les humeurs et les styles.
- 😺 **19 humeurs** : content, endormi, amoureux, cool, en larmes, cache-yeux…
- 🖌️ **3 styles** : `kawaii` (volume doux), `sticker` (bord découpé) et `minimal` (aplats).
- 👀 **Vivant** : clignement des yeux et oreille qui bouge en option, et une option `look` pour que le chat suive la souris.
- 🪶 **Léger** : ~7 Ko gzippé, aucune dépendance, ESM, types TypeScript inclus.
- 🖥️ **Partout** : renvoie une simple chaîne. Navigateur, Node, Deno, Bun, workers edge.
- ♿ **Accessible** : contraste vérifié sur chaque pelage, `<title>` en option, respecte `prefers-reduced-motion`.

## 📦 Installation

```sh
npm install catobatar
```

Sans outil de build, depuis un CDN :

```html
<script type="module">
  import { catobatar } from "https://cdn.jsdelivr.net/npm/catobatar/+esm";
  document.body.innerHTML = catobatar("bonjour");
</script>
```

## 🚀 Exemples

```js
import { catobatar, catobatarUri, describe } from "catobatar";

el.innerHTML = catobatar("alice", { size: 64, background: "circle", animate: "hover" }); // SVG inline
img.src = catobatarUri("bob", { expression: "happy" });                                // pour <img src>
describe("alice"); // { breed: "scottish-fold", coat: "white", … }
```

React, Vue, Svelte, serveur Node : voir les exemples du [README anglais](README.md#-quick-start), le code est le même.

## 🎛️ Options

| Option | Type | Défaut | Rôle |
|---|---|---|---|
| `size` | `number` | — | Ajoute `width`/`height`. Sinon, le CSS décide. |
| `background` | `"none" \| "circle" \| "square" \| "squircle"` | `"none"` | Forme du fond. |
| `backgroundColor` | couleur CSS | pastel tiré du nom | Couleur du fond. |
| `style` | `"kawaii" \| "sticker" \| "minimal"` | `"kawaii"` | Style de dessin. |
| `expression` | une des 19 humeurs | `"idle"` | L'humeur du chat. |
| `animate` | `"hover" \| "always"` | — | Clignement + oreille. |
| `look` | `[x, y]` dans `[-1, 1]` | `[0, 0]` | Où le chat regarde. |
| `traits` | `TraitPins` | tirés du nom | Fige certains traits. |
| `normalize` | `boolean` | `true` | NFC + trim + minuscules avant le hash. |
| `title` | `string` | — | Ajoute un `<title>` accessible. |

<img src="docs/moods.svg" alt="Les 19 humeurs" width="100%">

<img src="docs/breeds.svg" alt="Les 8 races" width="100%">

Figer un trait, par son nom ou par une position entre 0 et 1 :

```js
catobatar("alice", { traits: { breed: "persian", coat: "lilac" } });
catobatar("alice", { traits: { extra: "bow" } }); // un nœud pour tout le monde à Noël 🎀
```

La liste complète des traits et de leurs valeurs est dans la [référence de l'API](docs/API.md).

## 🧠 Garantie de stabilité

Le même nom donne le même chat **au sein d'une version majeure**. Tout changement qui modifierait des avatars existants sort dans une nouvelle version majeure. Tu n'as rien à stocker : chaque utilisateur garde son chat.

## 🤝 Contribuer

Les idées, nouvelles humeurs, nouvelles races et rapports de bugs sont les bienvenus. Voir [CONTRIBUTING.md](CONTRIBUTING.md).

Si catobatar t'a fait sourire, **une ⭐ sur GitHub aide beaucoup !**

## 📄 Licence

[MIT](LICENSE). Les dessins sont originaux. L'idée d'avatars déterministes à partir d'un texte vient de [blobatar](https://blobatar.dev).
