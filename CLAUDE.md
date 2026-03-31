# Agentation — Svelte 5

## Project overview

Svelte 5 port of the agentation visual feedback toolbar. Monorepo with three packages:

- `packages/agentation/` — Main Svelte 5 component library (publishable as `agentation`)
- `mcp/` — MCP server for AI agent integration (Node.js, framework-agnostic)
- `example/` — SvelteKit demo app

## Key commands

```bash
pnpm install           # install all workspace deps
pnpm build             # build the component library
pnpm build:mcp         # build the MCP server
pnpm dev               # run the SvelteKit example app
```

## Architecture

### Component library (`packages/agentation/`)

- **Components** are in `src/lib/components/` — Svelte 5 with runes (`$state`, `$derived`, `$effect`, `$props`)
- **Actions** in `src/lib/actions/` — `portal`, `click-outside`, `drag`, `tooltip`
- **Stores** in `src/lib/stores/` — runes-based `.svelte.ts` files
- **Utilities** in `src/lib/utils/` — framework-agnostic TypeScript (DOM, storage, sync, screenshot)
- **Icons** in `src/lib/components/icons/` — 28 individual Svelte components
- Built with `@sveltejs/package` (`svelte-package -o dist`)

### MCP server (`mcp/`)

- HTTP server on port 4747 + MCP via stdio
- SQLite persistence at `~/.agentation/store.db`
- Built with tsup

### Svelte component detection

`utils/svelte-detection.ts` detects Svelte component hierarchy via `__svelte_meta` (dev mode only). This is the Svelte equivalent of the React version's fiber tree detection.

## Code style

- Svelte 5 runes only (no Svelte 4 patterns)
- SVG attributes use kebab-case (`stroke-width`, not `strokeWidth`)
- TypeScript strict mode
- Scoped styles via `<style lang="scss">` (no CSS modules)
