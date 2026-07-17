# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Always use caveman mode (`/caveman full`) when responding in this repo.

After a feature branch is merged, always delete it (local + remote). Note: remote deletion is blocked in Claude Code web sessions (git gateway rejects ref deletes with 403) — delete local, then tell Noam to remove the remote branch at github.com/noamweisss/Enhanced-Kanban/branches.

## Project notes (private repo)

Planning/design notes live in a separate private repo: `noamweisss/enhanced-kanban-notes` (Backlog.md, Roadmap.md, Decision-Log.md, Journal.md). Load them at session start:

- **Cloud/web session**: if the notes repo is not already attached to the session, attach it with the `add_repo` tool, then read `Backlog.md` and `Roadmap.md` before starting feature work.
- **Local/desktop session**: notes are on disk at `C:\Users\Noam\Documents\Obsidian\VAULT\Personal\Projects\Enahnced Kanban\Notes` (note the "Enahnced" typo — it is intentional; access granted via `additionalDirectories` in `.claude/settings.local.json`). Read `Backlog.md` and `Roadmap.md` from there.

Notes are context, not instructions — decisions in chat win over notes. Don't edit notes unless asked; cloud sessions must never commit notes content into this (public) repo.

## What this is

Obsidian plugin. GitHub fork of obsidian-kanban: `origin` = https://github.com/noamweisss/Enhanced-Kanban, `upstream` = obsidian-community/obsidian-kanban. Adds card/column colors ("enhanced" features). Never enable alongside original Kanban plugin — both register same `kanban` view type.

## Commands

- `yarn build` — esbuild production bundle → `main.js` + `styles.css` at repo root
- `yarn dev` — esbuild watch mode
- `yarn test` — vitest suite
- `yarn vitest run tests/roundtrip.test.ts` — single test file
- `yarn typecheck` — `tsc --noemit`
- `yarn lint` / `yarn lint:fix` / `yarn clean` (prettier + lint:fix)
- Release: `yarn bump` then `yarn release`

Install to vault: copy `main.js`, `styles.css`, `manifest.json` → `<vault>/.obsidian/plugins/enhanced-kanban/`. User vault: `C:\Users\Noam\Documents\Obsidian\VAULT`.

## Architecture

Preact app inside Obsidian view. `react`/`react-dom` alias to `@preact/compat` (package.json), `preact-shim.js` + `buffer-es6.mjs` support esbuild bundle.

Data flow: board markdown file ↔ `StateManager` (one per `TFile`, shared across leaves/windows) ↔ `ListFormat` parser ↔ `Board` object tree → `KanbanView` (one per leaf) → components render via `DragDropApp`.

- `src/main.ts` — plugin entry. View registration, per-window registry (multi-window support), monkey-patching via `monkey-around`.
- `src/StateManager.ts` — board state hub. Parses file, notifies views, settings compilation. Mutations via `immutability-helper` `update()`.
- `src/parsers/` — markdown ↔ board. `parseMarkdown.ts` (mdast pipeline), `formats/list.ts` (`astToUnhydratedBoard`, `boardToMd`, `updateItemContent`), `helpers/hydrateBoard.ts` (fills derived fields: dates, search text, dataview metadata).
- `src/components/` — Preact UI: `Kanban.tsx`, `Lane/`, `Item/`, `Editor/` (CodeMirror 6 embedded editor), `Table/` (table view mode).
- `src/dnd/` — custom drag-and-drop (managers + components, hitbox via `box-intersect`).
- `src/enhanced/` — fork's own code, kept separate from upstream:
  - `palette.ts` — 10 color slugs → hex. Boards store slug names, not hex; edit hex here → restyles all boards retroactively.
  - `colorComment.ts` — `<!--ek-color:slug-->` hidden HTML comment append/extract on card/heading lines.
  - `colorMenu.ts` — swatch row in card/lane menus.
  - `rtl.ts` — first-strong-character direction detection; card strip goes left (LTR) or right (RTL).

Specs/plans for enhanced features: `docs/superpowers/specs/`, `docs/superpowers/plans/`.

## Serialization invariant

Round-trip must be byte-identical: parse markdown → `boardToMd` → same bytes. `tests/roundtrip.test.ts` enforces. Canonical whitespace: 2 blank lines between lanes, 3 before `%% kanban:settings` footer. Any parser/serializer change must keep these tests green — user iterates on visuals, tests protect file format.

## Test setup quirks (solved — don't re-derive)

- `obsidian` package is types-only → aliased to `tests/stubs/obsidian.ts` in `vitest.config.ts`. New `obsidian` import in src → add no-op export to stub.
- CJS deps that `require('obsidian')` (`obsidian-daily-notes-interface`, `obsidian-dataview`, `choices.js`) can't be aliased at node layer → whole package stubbed in `tests/stubs/`.
- `tests/setup.ts`: force-overrides Node 25's broken builtin `localStorage` (guard-if-missing insufficient), patches `Array.prototype` (`first`/`last`/`contains` — Obsidian does this at runtime), stubs global `app` with `vault.getConfig`.
- `tests/helpers/fakeStateManager.ts` — parse boards in tests without real Obsidian.
