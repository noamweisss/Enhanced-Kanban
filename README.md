# Enhanced Kanban

Fork of [obsidian-kanban](https://github.com/obsidian-community/obsidian-kanban) (MIT) by mgmeyers and the obsidian-community maintainers. Adds first-class color coding for cards and columns. All credit for the underlying plugin goes to upstream; original README follows below.

> **Note:** Do not enable this plugin and the original Kanban plugin at the same time — both register the same `kanban` view type and will conflict.

## Enhanced features

### Card and column colors (v0.1.0)

Color-code cards and columns directly — no tag workarounds.

**Usage**

- **Card:** right-click a card (or its `⋯` menu) → click a color swatch. A 4px strip appears on the card's edge. Click the crossed-out swatch ("None") to clear.
- **Column:** column `⋯` menu → same swatch row. The column header gets a background tint.

**Behavior**

- 10 curated colors: red, orange, yellow, green, teal, blue, purple, pink, gray, brown. Hues live in one place (`src/enhanced/palette.ts`) — editing a hex there restyles every board retroactively, because boards store color *names*, not hex values.
- The card strip follows the card's text direction: left edge for LTR text (English), right edge for RTL text (Hebrew, Arabic). Direction is decided by the first strong directional character, like the browser's `dir="auto"`.
- Column tint adapts to light/dark themes automatically (`color-mix` against the theme background).

**Markdown format**

Colors persist as hidden HTML comments in the board file, so they sync like any other text and never appear in kanban view, reading view, or edit boxes:

```markdown
## In progress <!--ek-color:blue-->

- [ ] Fix login bug <!--ek-color:red-->
- [ ] Write blog post
```

Colors survive card edits, drags between columns, column renames, and Obsidian restarts. Deleting the comment in raw markdown clears the color.

**Development**

- `yarn install`, `yarn build` → `main.js` + `styles.css`; copy with `manifest.json` into `<vault>/.obsidian/plugins/enhanced-kanban/`.
- `yarn test` runs the vitest suite (parser round-trip tests guarantee color comments serialize byte-identically); `yarn typecheck` for types.

---

# Obsidian Kanban Plugin

**The Kanban plugin is looking for new maintainers.** Interested? [Read more here.](https://github.com/mgmeyers/obsidian-kanban/blob/main/MAINTAINERS.md)

---

Create markdown-backed Kanban boards in [Obsidian](https://obsidian.md/)

- [Bugs, Issues, & Feature Requests](https://github.com/mgmeyers/obsidian-kanban/issues)
- [Development Roadmap](https://github.com/mgmeyers/obsidian-kanban/projects/1)

![Screen Shot 2021-09-16 at 12.58.22 PM.png](https://github.com/mgmeyers/obsidian-kanban/blob/main/docs/Assets/Screen%20Shot%202021-09-16%20at%2012.58.22%20PM.png)

![Screen Shot 2021-09-16 at 1.10.38 PM.png](https://github.com/mgmeyers/obsidian-kanban/blob/main/docs/Assets/Screen%20Shot%202021-09-16%20at%201.10.38%20PM.png)

## Documentation

Find the plugin documentation here: [Obsidian Kanban Plugin Documentation](https://publish.obsidian.md/kanban/)
