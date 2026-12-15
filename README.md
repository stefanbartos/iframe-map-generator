# iframe-map-generator

Generate an embeddable `<iframe>` with a Leaflet/OpenStreetMap map and markers from a JSON config.

## Prerequisites

- [Bun](https://bun.sh/) 1.4.5 or later — package manager, script runner and TypeScript runtime

Node.js is not required: `bunfig.toml` makes `bun run` execute all scripts and tools with Bun, and holds the `bun fmt` settings.

```sh
bun --version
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

| Script              | Description                                                    |
| ------------------- | -------------------------------------------------------------- |
| `bun run dev`       | Regenerate on every file change                                |
| `bun run typecheck` | Type-check with Bun's built-in checker (`bun check`)           |
| `bun test`          | Run the tests                                                  |
| `bun run lint`      | Lint with oxlint                                               |
| `bun fmt`           | Format with Bun's built-in formatter (`--check` to only check) |
| `bun run check`     | Format check, lint, type-check and tests                       |
