# ADR 0001: TypeScript modules built with Vite, published on GitHub Pages

Date: 2026-12-29. Status: accepted.

## Context
The game was one HTML file. It opened with a double click, but the rules called sound and
drawing code directly, and adding content by editing data alone failed silently: a new tower
built but never fired, and a fourth map never saved its stars.

## Decision
- TypeScript modules, bundled by Vite. Dependencies point one way: `data` ← `sim` ← `render`, `audio`, `ui` ← `app`.
- `sim` has no DOM library (`tsconfig.sim.json`) and reports what happened as events.
- Per-tower art and sound, and per-scenery art, are `Record`s keyed by id, so a missing one does not compile.
- No entity system or plugin layer: nothing needs it yet.

## Consequences
- Opening `index.html` from disk no longer works (browsers block modules on `file://`).
- Node is needed to develop.
- Progress saved by the file version is not visible on the web version: storage is per origin.
