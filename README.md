# DungeonForge

A turn-based dungeon crawler engine built with TypeScript. Features procedural dungeon generation, D&D 5e SRD combat mechanics, and fog-of-war exploration. Playable in the terminal or the browser.

## Project Structure

This is a pnpm monorepo with three packages:

- **`packages/core`** - Game engine library: dice rolling, entity management, procedural map generation, turn-based combat, and a pluggable ruleset system (ships with SRD 5e).
- **`packages/cli`** - Terminal interface. An interactive REPL for playing in the command line with ASCII rendering.
- **`packages/web`** - Browser interface. A Vite-powered single-page app with DOM-based rendering.

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [pnpm](https://pnpm.io/)

### Install

```bash
pnpm install
```

### Build

```bash
pnpm build
```

### Play (CLI)

```bash
pnpm dev:cli
```

### Play (Web)

```bash
pnpm dev:web
```

## CLI Commands

| Command | Description |
|---|---|
| `move <n\|s\|e\|w>` | Move in a direction |
| `attack` | Attack a nearby monster |
| `look` | Examine your surroundings |
| `map` | Display the dungeon map |
| `status` | Show character stats and HP |
| `log` | View the game event log |
| `help` | List available commands |

## Architecture

```
core         <- Pure game logic, no UI dependencies
├── cli      <- Terminal UI wrapper
└── web      <- Browser UI wrapper
```

The core package handles all game state, combat resolution, and map generation. The CLI and web packages are thin UI layers that consume events from the engine and render output to their respective platforms.

## Tech Stack

- TypeScript
- pnpm workspaces
- tsup (library bundling)
- Vite (web dev server / bundling)
