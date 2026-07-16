# Card & Column Colors Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add manual color coding for cards (left strip) and columns (header tint) to a renamed fork of obsidian-kanban, with colors stored as hidden HTML comments in the board markdown.

**Architecture:** Colors are palette *slugs* (e.g. `red`), persisted as `<!--ek-color:red-->` comments — on the card's line for cards, on the `## Heading` line for lanes. The parser strips comments into `item.data.color` / `lane.data.color`; the serializer re-appends them. Rendering is CSS-only via a `--ek-color` custom property + `ek-has-color` class. Color picking happens in the existing card/lane context menus via a swatch row. New code concentrates in `src/enhanced/`; upstream files get minimal surgical edits.

**Tech Stack:** TypeScript, Preact, mdast (remark) parser, LESS, esbuild. Tests: vitest (new — upstream has zero test infra), with an `obsidian` module stub.

## Global Constraints

- Plugin id: `enhanced-kanban`; plugin name: `Enhanced Kanban` (spec: installs alongside original).
- Color comment syntax, exact: `<!--ek-color:SLUG-->` where SLUG matches `[a-z]+`.
- Palette slugs, exact 10: `red, orange, yellow, green, teal, blue, purple, pink, gray, brown`. Slugs stored in markdown; hexes only in `src/enhanced/palette.ts`.
- Comments must be invisible in kanban view and in the card/lane edit textareas (stripped from `title` AND `titleRaw`; re-appended only at serialization).
- Round-trip guarantee: parse → serialize is byte-identical for boards with and without colors.
- Package manager: `yarn` (v1, repo has yarn.lock). Build: `yarn build`. Tests: `yarn test` (vitest, added by Task 2).
- Commit after every task. Repo remote `upstream` = original plugin; do not push anywhere.
- MIT license + upstream credit must remain intact.

---

### Task 1: Rebrand fork

**Files:**
- Modify: `manifest.json`
- Modify: `package.json:2-4`
- Modify: `README.md` (top only)

**Interfaces:**
- Produces: plugin identity consumed by Obsidian at install time. No code consumes this.

- [ ] **Step 1: Update manifest.json**

Replace the full file contents with:

```json
{
	"id": "enhanced-kanban",
	"name": "Enhanced Kanban",
	"version": "0.1.0",
	"minAppVersion": "1.0.0",
	"description": "Markdown-backed Kanban boards with first-class card and column colors. Fork of obsidian-kanban by mgmeyers.",
	"author": "Noam (fork of mgmeyers/obsidian-kanban)",
	"authorUrl": "https://github.com/obsidian-community/obsidian-kanban",
	"isDesktopOnly": false
}
```

(`helpUrl` removed — points at upstream docs that won't match this fork.)

- [ ] **Step 2: Update package.json name/version/description**

Change only these three fields:

```json
  "name": "enhanced-kanban",
  "version": "0.1.0",
  "description": "Enhanced Kanban — fork of obsidian-kanban with card/column colors",
```

- [ ] **Step 3: Add fork notice to README.md**

Insert at the very top of `README.md`, above the existing first line:

```markdown
# Enhanced Kanban

Fork of [obsidian-kanban](https://github.com/obsidian-community/obsidian-kanban) (MIT) by mgmeyers and the obsidian-community maintainers. Adds first-class color coding for cards and columns. All credit for the underlying plugin goes to upstream; original README follows below.

> **Note:** Do not enable this plugin and the original Kanban plugin at the same time — both register the same `kanban` view type and will conflict.

---

```

- [ ] **Step 4: Verify build still works**

Run: `yarn install && yarn build`
Expected: exits 0, produces `main.js` and `styles.css` in repo root. (First run may take a while.)

- [ ] **Step 5: Commit**

```bash
git add manifest.json package.json README.md yarn.lock
git commit -m "chore: rebrand fork as enhanced-kanban"
```

---

### Task 2: Test infrastructure (vitest + obsidian stub + round-trip baseline)

**Files:**
- Create: `vitest.config.ts`
- Create: `tests/setup.ts`
- Create: `tests/stubs/obsidian.ts`
- Create: `tests/helpers/fakeStateManager.ts`
- Create: `tests/roundtrip.test.ts`
- Modify: `package.json` (scripts + devDependencies)

**Interfaces:**
- Produces: `createFakeStateManager(settingsOverrides?: Record<string, any>): StateManager` (a duck-typed fake, cast `as any`), and `parseBoard(sm, md)` test helper returning `Board`, and `yarn test` command. Tasks 4 and 5 write tests using these.
- Consumes: upstream `parseMarkdown` (`src/parsers/parseMarkdown.ts`), `astToUnhydratedBoard`, `boardToMd` (`src/parsers/formats/list.ts`).

- [ ] **Step 1: Add devDependencies and test script**

Run: `yarn add -D vitest moment`

In `package.json` scripts add:

```json
    "test": "vitest run",
```

- [ ] **Step 2: Create vitest.config.ts**

```ts
import { defineConfig } from 'vitest/config';
import * as path from 'path';

export default defineConfig({
  resolve: {
    alias: {
      obsidian: path.resolve(__dirname, 'tests/stubs/obsidian.ts'),
      src: path.resolve(__dirname, 'src'),
    },
  },
  test: {
    environment: 'node',
    setupFiles: ['tests/setup.ts'],
    include: ['tests/**/*.test.ts'],
  },
});
```

- [ ] **Step 3: Create tests/setup.ts**

Upstream modules touch `window.localStorage` at module load (`src/lang/helpers.ts:53`). Stub globals before any test file imports source modules:

```ts
const g = globalThis as any;

if (!g.window) g.window = g;
if (!g.localStorage) {
  g.localStorage = {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {},
  };
}
if (!g.activeWindow) g.activeWindow = g;
if (!g.activeDocument) g.activeDocument = {};
if (!g.createFragment) g.createFragment = () => ({});
```

- [ ] **Step 4: Create tests/stubs/obsidian.ts**

The `obsidian` package is types-only; at plugin runtime the app supplies it. Tests get this stub. Baseline below covers the import graph reached from the parsers (`Settings.ts`, `KanbanView.ts` etc. get pulled in transitively via `common.ts` → `MetadataTable.tsx`). If a test run fails with "X is not exported by obsidian", add `export class X {}` (or a no-op function) here — that is the expected way to extend the stub.

```ts
import m from 'moment';

export const moment: any = m;

export class App {}
export class Component {
  load() {}
  unload() {}
  addChild() {}
  removeChild() {}
  registerEvent() {}
}
export class Events {
  on() {}
  off() {}
  trigger() {}
}
export class Modal {}
export class Notice {}
export class Menu {
  addItem() { return this; }
  addSeparator() { return this; }
  showAtMouseEvent() {}
  hide() {}
}
export class MenuItem {}
export class Plugin extends Component {}
export class PluginSettingTab {}
export class Setting {}
export class ItemView extends Component {}
export class TextFileView extends ItemView {}
export class MarkdownView {}
export class MarkdownRenderer {
  static render() {}
}
export class MarkdownRenderChild extends Component {}
export class TAbstractFile {}
export class TFile extends TAbstractFile {}
export class TFolder extends TAbstractFile {}
export class WorkspaceLeaf {}
export class ButtonComponent {}
export class ExtraButtonComponent {}
export class TextComponent {}
export class TextAreaComponent {}
export class ToggleComponent {}
export class DropdownComponent {}
export class SliderComponent {}
export class MomentFormatComponent {}

export const Platform = {
  isMobile: false,
  isPhone: false,
  isTablet: false,
  isDesktop: true,
  isDesktopApp: true,
};

export function setIcon() {}
export function debounce(fn: any) {
  const wrapped = (...args: any[]) => fn(...args);
  wrapped.cancel = () => {};
  return wrapped as any;
}
export function getLinkpath(p: string) {
  return p;
}
export function normalizePath(p: string) {
  return p;
}
export function requireApiVersion() {
  return true;
}
export function htmlToMarkdown(s: string) {
  return s;
}
export function addIcon() {}

export function parseYaml(str: string): any {
  const out: Record<string, any> = {};
  for (const line of str.split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx === -1 || !line.trim()) continue;
    const key = line.slice(0, idx).trim();
    let val: any = line.slice(idx + 1).trim();
    if (val === 'true') val = true;
    else if (val === 'false') val = false;
    else if (val !== '' && !isNaN(Number(val))) val = Number(val);
    out[key] = val;
  }
  return out;
}

export function stringifyYaml(obj: any): string {
  return (
    Object.entries(obj || {})
      .map(([k, v]) => `${k}: ${v}`)
      .join('\n') + '\n'
  );
}
```

- [ ] **Step 5: Create tests/helpers/fakeStateManager.ts**

```ts
import { astToUnhydratedBoard } from 'src/parsers/formats/list';
import { parseMarkdown } from 'src/parsers/parseMarkdown';

export function createFakeStateManager(settingsOverrides: Record<string, any> = {}) {
  const settings: Record<string, any> = {
    'date-trigger': '@',
    'time-trigger': '@@',
    'date-format': 'YYYY-MM-DD',
    'time-format': 'HH:mm',
    'date-display-format': 'YYYY-MM-DD',
    'link-date-to-daily-note': false,
    'move-tags': false,
    'move-dates': false,
    'move-task-metadata': false,
    'inline-metadata-position': 'body',
    'hide-card-count': false,
    ...settingsOverrides,
  };

  const sm: any = {
    file: { path: 'board.md' },
    app: {
      metadataCache: { getFirstLinkpathDest: () => null },
      vault: {},
    },
    getSetting: (key: string) => settings[key],
    compileSettings: (s: Record<string, any>) => {
      Object.assign(settings, s);
    },
    useSetting: (key: string) => settings[key],
  };

  return sm;
}

export function parseBoard(sm: any, md: string) {
  const { ast, settings, frontmatter } = parseMarkdown(sm, md);
  return astToUnhydratedBoard(sm, settings, frontmatter, ast, md);
}
```

- [ ] **Step 6: Write baseline round-trip test (no colors yet)**

`tests/roundtrip.test.ts`:

```ts
import { boardToMd } from 'src/parsers/formats/list';
import { describe, expect, it } from 'vitest';

import { createFakeStateManager, parseBoard } from './helpers/fakeStateManager';

export const plainBoard = [
  '---',
  '',
  'kanban-plugin: board',
  '',
  '---',
  '',
  '## Todo',
  '',
  '- [ ] Card one',
  '- [ ] Card two #urgent',
  '',
  '',
  '',
  '## Done',
  '',
  '- [x] Card three',
  '',
  '',
  '',
  '%% kanban:settings',
  '```',
  '{"kanban-plugin":"board"}',
  '```',
  '%%',
].join('\n');

describe('board round-trip', () => {
  it('round-trips a plain board byte-identically', () => {
    const sm = createFakeStateManager();
    const board = parseBoard(sm, plainBoard);
    expect(boardToMd(board)).toEqual(plainBoard);
  });

  it('is idempotent (serialize(parse(serialize(parse(md)))) is stable)', () => {
    const sm = createFakeStateManager();
    const once = boardToMd(parseBoard(sm, plainBoard));
    const twice = boardToMd(parseBoard(sm, once));
    expect(twice).toEqual(once);
  });
});
```

- [ ] **Step 7: Run tests**

Run: `yarn test`
Expected: 2 tests PASS. If the byte-identical assertion fails on whitespace only, adjust the `plainBoard` fixture to match `boardToMd`'s actual canonical output (print the diff, inspect, fix the fixture — canonical form is defined by upstream's serializer, not by us). If imports fail on missing obsidian exports, extend the stub (Step 4 note).

- [ ] **Step 8: Commit**

```bash
git add vitest.config.ts tests package.json yarn.lock
git commit -m "test: add vitest infra, obsidian stub, board round-trip baseline"
```

---

### Task 3: Palette module + color-comment helpers

**Files:**
- Create: `src/enhanced/palette.ts`
- Create: `src/enhanced/colorComment.ts`
- Test: `tests/enhanced.test.ts`

**Interfaces:**
- Produces (Tasks 4-8 consume these exact names):
  - `EK_PALETTE: { slug: string; label: string; hex: string }[]`
  - `ekColorToHex(slug: string | undefined): string | undefined`
  - `EK_COLOR_COMMENT_RE: RegExp` — matches one comment, capture group 1 = slug
  - `extractEkColor(text: string): { text: string; color?: string }` — strips first comment, returns cleaned text
  - `appendEkColor(text: string, color: string | undefined): string` — appends comment to end of first line
  - `ekColorComment(slug: string): string`

- [ ] **Step 1: Write failing tests**

`tests/enhanced.test.ts`:

```ts
import { appendEkColor, ekColorComment, extractEkColor } from 'src/enhanced/colorComment';
import { EK_PALETTE, ekColorToHex } from 'src/enhanced/palette';
import { describe, expect, it } from 'vitest';

describe('palette', () => {
  it('has the 10 spec slugs', () => {
    expect(EK_PALETTE.map((c) => c.slug)).toEqual([
      'red', 'orange', 'yellow', 'green', 'teal',
      'blue', 'purple', 'pink', 'gray', 'brown',
    ]);
  });

  it('maps slugs to hexes and unknown slugs to undefined', () => {
    expect(ekColorToHex('red')).toMatch(/^#[0-9a-f]{6}$/);
    expect(ekColorToHex('nope')).toBeUndefined();
    expect(ekColorToHex(undefined)).toBeUndefined();
  });
});

describe('colorComment', () => {
  it('extracts a color comment and strips it', () => {
    expect(extractEkColor('Fix login bug <!--ek-color:coral-->')).toEqual({
      text: 'Fix login bug',
      color: 'coral',
    });
  });

  it('returns text unchanged when no comment', () => {
    expect(extractEkColor('Fix login bug')).toEqual({ text: 'Fix login bug' });
  });

  it('extracts from multiline text, comment on first line', () => {
    expect(extractEkColor('Title <!--ek-color:red-->\nbody line')).toEqual({
      text: 'Title\nbody line',
      color: 'red',
    });
  });

  it('appends to end of first line for multiline text', () => {
    expect(appendEkColor('Title\nbody', 'red')).toEqual('Title <!--ek-color:red-->\nbody');
  });

  it('appends to single-line text', () => {
    expect(appendEkColor('Title', 'blue')).toEqual('Title <!--ek-color:blue-->');
  });

  it('append with undefined color is a no-op', () => {
    expect(appendEkColor('Title', undefined)).toEqual('Title');
  });

  it('roundtrips extract(append(x))', () => {
    const appended = appendEkColor('Do thing\nmore', 'teal');
    expect(extractEkColor(appended)).toEqual({ text: 'Do thing\nmore', color: 'teal' });
  });

  it('ekColorComment formats exactly', () => {
    expect(ekColorComment('red')).toEqual('<!--ek-color:red-->');
  });
});
```

Note: `extractEkColor` accepts ANY `[a-z]+` slug (e.g. `coral` above) — validation against the palette happens at render time via `ekColorToHex`, so palette changes never corrupt parsing.

- [ ] **Step 2: Run tests to verify they fail**

Run: `yarn test`
Expected: FAIL — cannot resolve `src/enhanced/colorComment`.

- [ ] **Step 3: Implement palette.ts**

```ts
export interface EnhancedColor {
  slug: string;
  label: string;
  hex: string;
}

export const EK_PALETTE: EnhancedColor[] = [
  { slug: 'red', label: 'Red', hex: '#e2554d' },
  { slug: 'orange', label: 'Orange', hex: '#e8863c' },
  { slug: 'yellow', label: 'Yellow', hex: '#dfaf30' },
  { slug: 'green', label: 'Green', hex: '#5cae53' },
  { slug: 'teal', label: 'Teal', hex: '#3aa8a0' },
  { slug: 'blue', label: 'Blue', hex: '#4a90d9' },
  { slug: 'purple', label: 'Purple', hex: '#8c68d8' },
  { slug: 'pink', label: 'Pink', hex: '#d861a8' },
  { slug: 'gray', label: 'Gray', hex: '#8a8a8a' },
  { slug: 'brown', label: 'Brown', hex: '#a0715c' },
];

const bySlug = new Map(EK_PALETTE.map((c) => [c.slug, c.hex]));

export function ekColorToHex(slug: string | undefined): string | undefined {
  if (!slug) return undefined;
  return bySlug.get(slug);
}
```

- [ ] **Step 4: Implement colorComment.ts**

```ts
export const EK_COLOR_COMMENT_RE = /<!--ek-color:([a-z]+)-->/;
const EK_COLOR_STRIP_RE = /[ \t]*<!--ek-color:[a-z]+-->/;

export function ekColorComment(slug: string): string {
  return `<!--ek-color:${slug}-->`;
}

export function extractEkColor(text: string): { text: string; color?: string } {
  const match = text.match(EK_COLOR_COMMENT_RE);
  if (!match) return { text };
  return {
    text: text.replace(EK_COLOR_STRIP_RE, '').trimEnd(),
    color: match[1],
  };
}

export function appendEkColor(text: string, color: string | undefined): string {
  if (!color) return text;
  const newlineIdx = text.indexOf('\n');
  if (newlineIdx === -1) return `${text} ${ekColorComment(color)}`;
  return `${text.slice(0, newlineIdx)} ${ekColorComment(color)}${text.slice(newlineIdx)}`;
}
```

Note on `extractEkColor` multiline: `EK_COLOR_STRIP_RE` has no `g` flag and `[ \t]*` won't cross lines; `.trimEnd()` only fires when the comment was the line's end. For the multiline case (`'Title <!--...-->' + '\nbody'`) the strip yields `'Title\nbody'` because the space before the comment is consumed by `[ \t]*`. Verify with the tests — do not "simplify" the regexes.

- [ ] **Step 5: Run tests to verify they pass**

Run: `yarn test`
Expected: all PASS (baseline + new).

- [ ] **Step 6: Commit**

```bash
git add src/enhanced tests/enhanced.test.ts
git commit -m "feat: add color palette and ek-color comment helpers"
```

---

### Task 4: Card color — parse and serialize

**Files:**
- Modify: `src/components/types.ts:80-90` (ItemData)
- Modify: `src/parsers/formats/list.ts` (listItemToItemData ~line 92 and ~121; itemToMd ~line 403; updateItemContent ~line 335)
- Test: `tests/cardColor.test.ts`

**Interfaces:**
- Consumes: `extractEkColor`, `appendEkColor` from `src/enhanced/colorComment` (Task 3); `createFakeStateManager`, `parseBoard` (Task 2).
- Produces: `ItemData.color?: string` — Tasks 6 and 8 read/write this field. Serialization contract: `itemToMd` emits the comment at end of the card's first line, before any block id.

- [ ] **Step 1: Write failing tests**

`tests/cardColor.test.ts`:

```ts
import { boardToMd, updateItemContent } from 'src/parsers/formats/list';
import { describe, expect, it } from 'vitest';

import { createFakeStateManager, parseBoard } from './helpers/fakeStateManager';

const mdWithColors = [
  '---',
  '',
  'kanban-plugin: board',
  '',
  '---',
  '',
  '## Todo',
  '',
  '- [ ] Plain card',
  '- [ ] Colored card <!--ek-color:red-->',
  '- [ ] Full card #tag @{2026-07-16} <!--ek-color:teal-->',
  '',
  '',
  '',
  '%% kanban:settings',
  '```',
  '{"kanban-plugin":"board"}',
  '```',
  '%%',
].join('\n');

describe('card colors', () => {
  it('parses ek-color comment into item.data.color', () => {
    const sm = createFakeStateManager();
    const board = parseBoard(sm, mdWithColors);
    const items = board.children[0].children;

    expect(items[0].data.color).toBeUndefined();
    expect(items[1].data.color).toEqual('red');
    expect(items[2].data.color).toEqual('teal');
  });

  it('strips the comment from title and titleRaw', () => {
    const sm = createFakeStateManager();
    const board = parseBoard(sm, mdWithColors);
    const colored = board.children[0].children[1];

    expect(colored.data.titleRaw).toEqual('Colored card');
    expect(colored.data.title).not.toContain('ek-color');
    expect(colored.data.titleSearch).not.toContain('ek-color');
  });

  it('coexists with tags and dates', () => {
    const sm = createFakeStateManager();
    const board = parseBoard(sm, mdWithColors);
    const full = board.children[0].children[2];

    expect(full.data.color).toEqual('teal');
    expect(full.data.metadata.tags).toEqual(['#tag']);
    expect(full.data.metadata.dateStr).toEqual('2026-07-16');
    expect(full.data.titleRaw).toEqual('Full card #tag @{2026-07-16}');
  });

  it('round-trips a colored board byte-identically', () => {
    const sm = createFakeStateManager();
    const board = parseBoard(sm, mdWithColors);
    expect(boardToMd(board)).toEqual(mdWithColors);
  });

  it('preserves color across updateItemContent (card edit)', () => {
    const sm = createFakeStateManager();
    const board = parseBoard(sm, mdWithColors);
    const colored = board.children[0].children[1];

    const edited = updateItemContent(sm, colored, 'Renamed card');
    expect(edited.data.color).toEqual('red');
    expect(edited.data.titleRaw).toEqual('Renamed card');
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `yarn test`
Expected: cardColor tests FAIL (`color` undefined everywhere, round-trip drops comments).

- [ ] **Step 3: Add `color` to ItemData**

In `src/components/types.ts`, add one line to `interface ItemData` (after `metadata`):

```ts
export interface ItemData {
  blockId?: string;
  checked: boolean;
  checkChar: string;
  title: string;
  titleRaw: string;
  titleSearch: string;
  titleSearchRaw: string;
  metadata: ItemMetadata;
  forceEditMode?: boolean;
  color?: string;
}
```

- [ ] **Step 4: Parse the comment in listItemToItemData**

In `src/parsers/formats/list.ts`:

Add import at top (respect existing import sorting style):

```ts
import { appendEkColor, extractEkColor } from 'src/enhanced/colorComment';
```

In `listItemToItemData`, the `itemData` literal (~line 92) currently sets `titleRaw` from `itemContent`. Change `titleRaw` and add `color`, using `extractEkColor`:

```ts
  const { text: rawWithoutColor, color: ekColor } = extractEkColor(
    removeBlockId(dedentNewLines(replaceBrs(itemContent)))
  );

  const itemData: ItemData = {
    titleRaw: rawWithoutColor,
    color: ekColor,
    blockId: undefined,
    // ... rest of the literal unchanged
```

Then strip the comment from the *display* title. In the second `visit()` call (the one testing `node.type !== 'paragraph'`, ~line 113), add a new branch BEFORE the `blockid` branch:

```ts
      if (genericNode.type === 'html' && /^<!--ek-color:[a-z]+-->$/.test((genericNode as any).value)) {
        title = markRangeForDeletion(title, {
          start: node.position.start.offset - itemBoundary.start,
          end: node.position.end.offset - itemBoundary.start,
        });
        return true;
      }
```

(The comment parses as an mdast inline `html` node. `markRangeForDeletion` + the existing `executeDeletion` at ~line 194 removes it from `title`, so it never renders. `titleSearch` is built only from text/tag/link nodes, so it never contained the comment.)

- [ ] **Step 5: Serialize in itemToMd**

Replace `itemToMd` (~line 403):

```ts
function itemToMd(item: Item) {
  const titleRaw = appendEkColor(item.data.titleRaw, item.data.color);
  return `- [${item.data.checkChar}] ${addBlockId(indentNewLines(titleRaw), item)}`;
}
```

- [ ] **Step 6: Preserve color across card edits**

In `updateItemContent` (~line 335), the fresh `itemData` has no color (edit textarea shows the stripped `titleRaw`). Carry it over — after the `listItemToItemData` call, before the `update()`:

```ts
  const itemData = listItemToItemData(stateManager, md, (ast.children[0] as List).children[0]);
  if (itemData.color === undefined) itemData.color = oldItem.data.color;
```

(If the user pastes an explicit `<!--ek-color:x-->` into the editor, the parsed value wins; otherwise the old color sticks. Clearing goes through the menu, which bypasses this function.)

- [ ] **Step 7: Run tests**

Run: `yarn test`
Expected: all PASS, including Task 2 baseline (plain boards must be unaffected).

- [ ] **Step 8: Typecheck and commit**

Run: `yarn typecheck`
Expected: exits 0.

```bash
git add src/components/types.ts src/parsers/formats/list.ts tests/cardColor.test.ts
git commit -m "feat: parse and serialize card colors as hidden ek-color comments"
```

---

### Task 5: Lane color — parse and serialize

**Files:**
- Modify: `src/components/types.ts:16-23` (LaneData)
- Modify: `src/parsers/helpers/parser.ts:60-67` (parseLaneTitle)
- Modify: `src/parsers/formats/list.ts:407-427` (laneToMd)
- Test: `tests/laneColor.test.ts`

**Interfaces:**
- Consumes: `extractEkColor`, `ekColorComment` from `src/enhanced/colorComment`.
- Produces: `LaneData.color?: string` — Tasks 7 and 8 read/write it. `parseLaneTitle(str)` now returns `{ title, maxItems, color? }`; existing callers destructure `{ title, maxItems }` and keep working (verified: `src/components/Lane/LaneHeader.tsx:109` — and its ignoring `color` is CORRECT there, see Step 6 note).

- [ ] **Step 1: Write failing tests**

`tests/laneColor.test.ts`:

```ts
import { boardToMd } from 'src/parsers/formats/list';
import { parseLaneTitle } from 'src/parsers/helpers/parser';
import { describe, expect, it } from 'vitest';

import { createFakeStateManager, parseBoard } from './helpers/fakeStateManager';

const mdWithLaneColors = [
  '---',
  '',
  'kanban-plugin: board',
  '',
  '---',
  '',
  '## Todo <!--ek-color:blue-->',
  '',
  '- [ ] Card one',
  '',
  '',
  '',
  '## Capped (5) <!--ek-color:pink-->',
  '',
  '- [ ] Card two',
  '',
  '',
  '',
  '## Plain',
  '',
  '- [ ] Card three',
  '',
  '',
  '',
  '%% kanban:settings',
  '```',
  '{"kanban-plugin":"board"}',
  '```',
  '%%',
].join('\n');

describe('parseLaneTitle with colors', () => {
  it('extracts color and strips it from title', () => {
    expect(parseLaneTitle('Todo <!--ek-color:blue-->')).toEqual({
      title: 'Todo',
      maxItems: 0,
      color: 'blue',
    });
  });

  it('handles color together with maxItems', () => {
    expect(parseLaneTitle('Capped (5) <!--ek-color:pink-->')).toEqual({
      title: 'Capped',
      maxItems: 5,
      color: 'pink',
    });
  });

  it('handles plain titles', () => {
    expect(parseLaneTitle('Plain')).toEqual({ title: 'Plain', maxItems: 0, color: undefined });
  });
});

describe('lane colors', () => {
  it('parses lane color into lane.data.color', () => {
    const sm = createFakeStateManager();
    const board = parseBoard(sm, mdWithLaneColors);

    expect(board.children[0].data.color).toEqual('blue');
    expect(board.children[0].data.title).toEqual('Todo');
    expect(board.children[1].data.color).toEqual('pink');
    expect(board.children[1].data.maxItems).toEqual(5);
    expect(board.children[2].data.color).toBeUndefined();
  });

  it('round-trips lane colors byte-identically', () => {
    const sm = createFakeStateManager();
    const board = parseBoard(sm, mdWithLaneColors);
    expect(boardToMd(board)).toEqual(mdWithLaneColors);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `yarn test`
Expected: laneColor tests FAIL.

- [ ] **Step 3: Add `color` to LaneData**

`src/components/types.ts`:

```ts
export interface LaneData {
  shouldMarkItemsComplete?: boolean;
  title: string;
  maxItems?: number;
  dom?: HTMLDivElement;
  forceEditMode?: boolean;
  sorted?: LaneSort | string;
  color?: string;
}
```

- [ ] **Step 4: Extract color in parseLaneTitle**

Replace `parseLaneTitle` in `src/parsers/helpers/parser.ts:60-67` (add the import at the file top):

```ts
import { extractEkColor } from 'src/enhanced/colorComment';

export function parseLaneTitle(str: string) {
  str = replaceBrs(str);

  const { text, color } = extractEkColor(str);
  str = text;

  const match = str.match(/^(.*?)\s*\((\d+)\)$/);
  if (match == null) return { title: str, maxItems: 0, color };

  return { title: match[1], maxItems: Number(match[2]), color };
}
```

Note the comment sits AFTER `(5)` in the heading (`## Capped (5) <!--ek-color:pink-->`), so color extraction must run BEFORE the maxItems regex (which anchors `$`). The code above does this.

- [ ] **Step 5: Serialize in laneToMd**

In `src/parsers/formats/list.ts`, `laneToMd` (~line 407), replace the heading push:

```ts
function laneToMd(lane: Lane) {
  const lines: string[] = [];

  const heading = replaceNewLines(laneTitleWithMaxItems(lane.data.title, lane.data.maxItems));
  lines.push(`## ${heading}${lane.data.color ? ` ${ekColorComment(lane.data.color)}` : ''}`);
```

Add `ekColorComment` to the Task 4 import from `src/enhanced/colorComment`.

- [ ] **Step 6: Verify lane-title editing preserves color**

No code change — verify by reading: `src/components/Lane/LaneHeader.tsx:107-121` `onLaneTitleChange` destructures `{ title, maxItems }` from `parseLaneTitle(str)` and `$set`s only those two fields, so `lane.data.color` survives a rename. That is the desired behavior (the edit box never shows the comment, so the parse result's `color` is undefined there — using it would wipe the color on every rename).

- [ ] **Step 7: Run tests, typecheck, commit**

Run: `yarn test && yarn typecheck`
Expected: all PASS, 0 type errors.

```bash
git add src/components/types.ts src/parsers/helpers/parser.ts src/parsers/formats/list.ts tests/laneColor.test.ts
git commit -m "feat: parse and serialize lane colors on heading lines"
```

---

### Task 6: Card rendering — left strip

**Files:**
- Modify: `src/components/Item/Item.tsx:140-182` (DraggableItem)
- Modify: `src/styles.less` (append at end)

**Interfaces:**
- Consumes: `item.data.color` (Task 4), `ekColorToHex` (Task 3).
- Produces: CSS contract — element with classes `kanban-plugin__item ek-has-color` and inline `--ek-color` custom property. Manual-verify only (UI).

- [ ] **Step 1: Set class + CSS var in DraggableItem**

In `src/components/Item/Item.tsx`, add import:

```ts
import { ekColorToHex } from 'src/enhanced/palette';
```

In `DraggableItem` (~line 150), compute the color and spread it onto the existing `c('item')` div (~line 160):

```tsx
  const classModifiers: string[] = getItemClassModifiers(innerProps.item);
  const ekColor = ekColorToHex(innerProps.item.data.color);

  return (
    <div
      ref={(el) => {
        measureRef.current = el;
        bindHandle(el);
      }}
      className={c('item-wrapper')}
    >
      <div
        ref={elementRef}
        className={classcat([c('item'), ...classModifiers, ekColor ? 'ek-has-color' : ''])}
        style={ekColor ? { '--ek-color': ekColor } : undefined}
      >
```

(Everything inside the div stays untouched. Unknown slug → `ekColorToHex` returns undefined → renders as uncolored; nothing crashes.)

- [ ] **Step 2: Add LESS**

Append to `src/styles.less`:

```less
// ---- Enhanced Kanban: colors ----

.kanban-plugin__item.ek-has-color {
  border-left: 4px solid var(--ek-color);
}
```

- [ ] **Step 3: Build**

Run: `yarn build`
Expected: exits 0. (Visual verification happens in Task 9; this task only has to compile.)

- [ ] **Step 4: Commit**

```bash
git add src/components/Item/Item.tsx src/styles.less
git commit -m "feat: render card color as left border strip"
```

---

### Task 7: Lane rendering — header tint

**Files:**
- Modify: `src/components/Lane/LaneHeader.tsx:130-166`
- Modify: `src/styles.less` (append)

**Interfaces:**
- Consumes: `lane.data.color` (Task 5), `ekColorToHex` (Task 3).
- Produces: CSS contract — `kanban-plugin__lane-header-wrapper ek-has-color` + `--ek-color`. Manual-verify only.

- [ ] **Step 1: Set class + CSS var on the header wrapper**

In `src/components/Lane/LaneHeader.tsx`, add imports:

```ts
import classcat from 'classcat';
import { ekColorToHex } from 'src/enhanced/palette';
```

In the `LaneHeader` return (~line 132), replace the header wrapper div's opening tag:

```tsx
      <div
        // eslint-disable-next-line react/no-unknown-property
        onDblClick={onDoubleClick}
        className={classcat([c('lane-header-wrapper'), ekColor ? 'ek-has-color' : ''])}
        style={ekColor ? { '--ek-color': ekColor } : undefined}
      >
```

with `const ekColor = ekColorToHex(lane.data.color);` added just above the `return` statement.

- [ ] **Step 2: Add LESS**

Append to `src/styles.less` (below the Task 6 rule):

```less
.kanban-plugin__lane-header-wrapper.ek-has-color {
  background-color: color-mix(in srgb, var(--ek-color) 18%, var(--background-secondary));
  border-radius: var(--radius-m) var(--radius-m) 0 0;
}
```

(`--background-secondary` and `--radius-m` are Obsidian theme variables — the tint adapts to light/dark automatically. If the header looks like it overflows the lane's rounded corners during Task 9 verification, that's a polish item for the next iteration, not a blocker.)

- [ ] **Step 3: Build and commit**

Run: `yarn build`
Expected: exits 0.

```bash
git add src/components/Lane/LaneHeader.tsx src/styles.less
git commit -m "feat: render lane color as header tint"
```

---

### Task 8: Color picker in card and lane menus

**Files:**
- Create: `src/enhanced/colorMenu.ts`
- Modify: `src/components/Item/ItemMenu.ts:47-53` (menu construction in useItemMenu)
- Modify: `src/components/Lane/LaneMenu.tsx:91-104` (useSettingsMenu menu construction)
- Modify: `src/styles.less` (append swatch styles)

**Interfaces:**
- Consumes: `EK_PALETTE` (Task 3), `boardModifiers.updateItem(path, item)` / `boardModifiers.updateLane(path, lane)` (upstream, `src/helpers/boardModifiers.ts:30,34`), `ItemData.color` / `LaneData.color` (Tasks 4-5).
- Produces: `addEkColorSwatches(menu: Menu, current: string | undefined, onSelect: (slug: string | null) => void): void`

- [ ] **Step 1: Implement colorMenu.ts**

```ts
import { Menu } from 'obsidian';

import { EK_PALETTE } from './palette';

export function addEkColorSwatches(
  menu: Menu,
  current: string | undefined,
  onSelect: (slug: string | null) => void
) {
  menu.addSeparator();
  menu.addItem((item) => {
    const frag = createFragment();
    const row = frag.createDiv({ cls: 'ek-color-row' });

    const addSwatch = (slug: string | null, hex: string | null, label: string) => {
      const cls = ['ek-color-swatch'];
      if (slug === null) cls.push('ek-color-none');
      if ((current ?? null) === slug) cls.push('is-active');

      const swatch = row.createDiv({ cls: cls.join(' '), attr: { 'aria-label': label } });
      if (hex) swatch.style.setProperty('--ek-color', hex);
      swatch.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        onSelect(slug);
        menu.hide();
      });
    };

    EK_PALETTE.forEach((c) => addSwatch(c.slug, c.hex, c.label));
    addSwatch(null, null, 'None');

    item.setTitle(frag);
  });
}
```

(`createFragment` and `el.createDiv` are Obsidian's global DOM helpers, available in the plugin runtime. This module is not unit-tested — menus are manual-verify UI. `stopPropagation` keeps Obsidian's default menu-item click handler from firing; only a swatch click acts.)

- [ ] **Step 2: Wire into the card menu**

In `src/components/Item/ItemMenu.ts`, add imports:

```ts
import { addEkColorSwatches } from 'src/enhanced/colorMenu';
```

(`update` from immutability-helper is already imported at line 1.)

In `useItemMenu`, right after the initial `const menu = new Menu().addItem(...)` block that adds "Edit card" (~line 47-51), insert:

```ts
      addEkColorSwatches(menu, item.data.color, (slug) => {
        boardModifiers.updateItem(
          path,
          update(item, { data: { color: { $set: slug ?? undefined } } })
        );
      });
```

- [ ] **Step 3: Wire into the lane menu**

In `src/components/Lane/LaneMenu.tsx`, add import:

```ts
import { addEkColorSwatches } from 'src/enhanced/colorMenu';
```

In `useSettingsMenu`, inside the `useMemo`, after the "Edit list" / "Archive cards" `.addItem(...)` chain begins (~line 91-103), append to the chain — after the `'Archive cards'` item and before the existing `.addSeparator()`:

```ts
    addEkColorSwatches(menu, lane.data.color, (slug) => {
      boardModifiers.updateLane(
        path,
        update(lane, { data: { color: { $set: slug ?? undefined } } })
      );
    });
```

Note the upstream code builds `menu` with a fluent chain (`new Menu().addItem(...).addItem(...).addSeparator()...`). Break the chain after the `'Archive cards'` item: assign the intermediate to `menu`, call `addEkColorSwatches(menu, ...)`, then continue `menu.addSeparator()...` for the rest. `useMemo`'s dependency array must include everything referenced — check it lists `lane` and `path` (it depends on `lane.children` already via the sort options; extend the array if the linter flags it).

- [ ] **Step 4: Swatch styles**

Append to `src/styles.less`:

```less
.menu-item .ek-color-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 2px 0;
  max-width: 168px;
}

.menu-item .ek-color-swatch {
  width: 22px;
  height: 22px;
  border-radius: 4px;
  background-color: var(--ek-color);
  border: 1px solid var(--background-modifier-border);
  cursor: pointer;
}

.menu-item .ek-color-swatch:hover {
  box-shadow: 0 0 0 2px var(--background-modifier-border-hover);
}

.menu-item .ek-color-swatch.is-active {
  box-shadow: 0 0 0 2px var(--interactive-accent);
}

.menu-item .ek-color-swatch.ek-color-none {
  background:
    linear-gradient(
      to top left,
      transparent 45%,
      var(--text-faint) 47%,
      var(--text-faint) 53%,
      transparent 55%
    );
}
```

- [ ] **Step 5: Build, typecheck, commit**

Run: `yarn build && yarn typecheck`
Expected: both exit 0.

```bash
git add src/enhanced/colorMenu.ts src/components/Item/ItemMenu.ts src/components/Lane/LaneMenu.tsx src/styles.less
git commit -m "feat: add color swatch picker to card and lane menus"
```

---

### Task 9: Install into vault + manual verification

**Files:**
- No source changes. Deploys `main.js`, `manifest.json`, `styles.css` to the user's vault.

**Interfaces:**
- Consumes: build output of Tasks 1-8.

- [ ] **Step 1: Ask the user which vault to install into**

This requires user input — the vault path was deliberately deferred (spec: "vault chosen at install time"). Ask, then set `$VAULT` below accordingly.

- [ ] **Step 2: Full test + build**

Run: `yarn test && yarn typecheck && yarn build`
Expected: all green.

- [ ] **Step 3: Copy build output**

```bash
mkdir -p "$VAULT/.obsidian/plugins/enhanced-kanban"
cp main.js manifest.json styles.css "$VAULT/.obsidian/plugins/enhanced-kanban/"
```

- [ ] **Step 4: Manual verification checklist (user does this in Obsidian)**

Present this checklist to the user:

1. Disable the original Kanban plugin (both register the `kanban` view type — they conflict). Enable Enhanced Kanban in Community plugins.
2. Open/create a kanban board. Right-click a card → swatch row appears → pick red → card shows red left strip.
3. Open the board file as markdown (three-dot menu → "Open as markdown"): the card line ends with `<!--ek-color:red-->`; the card text is otherwise untouched.
4. Back in kanban view: double-click the card to edit — the comment must NOT appear in the edit box; save the edit; the color must survive.
5. Column ⋯ menu → pick blue → header shows blue tint. Rename the column — color survives. Check the heading line in markdown.
6. Drag the colored card to another column — color travels with it.
7. Pick "None" on the card — strip disappears, comment removed from markdown.
8. Toggle light/dark theme — strip and tint remain legible in both.
9. Reload Obsidian — colors persist.

- [ ] **Step 5: Tag the milestone**

```bash
git tag v0.1.0
```

(No pushing — local fork only.)

---

## Self-review notes

- Spec coverage: identity → T1; card storage/parse/serialize → T4; lane → T5; card render → T6; lane render → T7; menus/palette → T3+T8; tests → T2-T5; install/manual verify → T9. Out-of-scope items untouched. ✓
- Type consistency: `ItemData.color?: string`, `LaneData.color?: string`, `addEkColorSwatches(menu, current, onSelect)`, `extractEkColor`/`appendEkColor`/`ekColorComment`/`ekColorToHex`/`EK_PALETTE` used with the same signatures across tasks. ✓
- Known risk, called out where it bites: the vitest obsidian stub may need additional no-op exports depending on the transitive import graph (T2 Step 4 documents the exact remedy); the T2 fixture's canonical whitespace may need one observed-output adjustment (T2 Step 7 documents it).
