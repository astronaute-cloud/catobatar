# Changelog

All notable changes to this project are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).
Reminder: any change that alters an existing avatar is a **major** version.

## [Unreleased]

## [0.1.0] - 2026-12-03

First public release. 🐱

### Added
- `catobatar(name, options)`: deterministic cat-head avatar as an SVG string.
- `catobatarUri(name, options)`: the same, as a `data:` URI.
- `describe(name, options)`: the variant names a name resolves to.
- 8 breeds, 11 coats, 7 patterns, 5 eye shapes, 5 eye colours, 4 mouths, whiskers, 6 extras, 8 pastel backgrounds.
- 19 expressions, 3 drawing styles (`kawaii`, `sticker`, `minimal`).
- `animate` (blink + ear twitch, respects `prefers-reduced-motion`) and `look` (gaze direction, CSS-animatable).
- `traits` option to lock any trait by name or by position.
- Demo site: Three.js landing, live editor with shareable URLs, moods, breeds, styles, integration snippets, wall of cats, FR/EN.

[Unreleased]: https://github.com/astronaute-cloud/catobatar/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/astronaute-cloud/catobatar/releases/tag/v0.1.0
