# iframe-map-generator

Generate an embeddable `<iframe>` with a Leaflet/OpenStreetMap map and markers from a JSON config.

## Prerequisites

- [Bun](https://bun.sh/) 1.4.5 or later — package manager, script runner and TypeScript runtime
- [Node.js](https://nodejs.org/) 26 or later (see `.node-version`; a version manager such as [fnm](https://github.com/Schniz/fnm) is recommended)

```sh
bun --version && node --version
```

## Installation

```sh
bun install
```

## Usage

Edit `config.json`, then generate the iframe:

```sh
bun run start
```

The result is written to `dist/iframe.html`.

### Other scripts

| Script              | Description                           |
| ------------------- | ------------------------------------- |
| `bun run dev`       | Regenerate on every file change       |
| `bun run typecheck` | Type-check the sources with `tsc`     |
| `bun run format`    | Check formatting with Biome           |
