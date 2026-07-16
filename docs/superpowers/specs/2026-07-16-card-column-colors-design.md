# Enhanced Kanban v0.1 — Card & Column Colors

Date: 2026-07-16
Status: Approved

## Summary

Fork of [obsidian-kanban](https://github.com/obsidian-community/obsidian-kanban) (MIT) adding first-class color coding for cards and columns — no tag workarounds. Renamed so it installs alongside the original.

## Identity

- Manifest: id `enhanced-kanban`, name "Enhanced Kanban".
- Upstream credit kept in README and LICENSE.
- Upstream remains a git remote (`upstream`) so future fixes can be merged.
- Not published to community store as-is.

## Feature: card colors

### Storage

The card's first line gets a hidden HTML comment suffix:

```markdown
- [ ] Fix login bug <!--ek-color:coral-->
```

- The parser (`listItemToItemData` in `src/parsers/formats/list.ts`) strips the comment and sets `item.data.color` to the palette slug.
- The serializer re-appends the comment when writing markdown.
- Stores a palette *slug*, never a hex value — palette changes restyle all boards retroactively.
- Invisible in kanban view and Obsidian reading view; visible only in raw markdown.

### Rendering

- 4px left border strip on the card, full-strength palette hue.
- Implementation: card component sets a CSS class and `--ek-color` custom property; all visual styling lives in LESS.

### UI

- Existing card context menu / ⋯ menu (`src/components/Item/ItemMenu.ts`) gains a "Color" section: 10 swatches + "None" (clears the comment).

## Feature: column colors

### Storage

Same mechanism on the lane heading line:

```markdown
## In progress <!--ek-color:blue-->
```

- Parsed alongside `parseLaneTitle` handling; stored as `lane.data.color`.
- Survives column renames (comment travels with the heading line).
- Serializer re-appends on write.

### Rendering

- Column header background tint: palette hue mixed ~18% into theme background via `color-mix` — adapts to light/dark themes automatically.

### UI

- Existing lane menu (`src/components/Lane/LaneMenu.tsx`) gains the same "Color" section.

## Palette

Curated only, no custom picker. 10 slugs: `red, orange, yellow, green, teal, blue, purple, pink, gray, brown`. One hue per slug, defined in a single module `src/enhanced/palette.ts`. Strip uses the raw hue; tints derive via `color-mix`.

## Testing

- Add vitest + a minimal `obsidian` module stub (upstream has no test infra).
- v0.1 test scope, parser/serializer only:
  1. Card color comment parses into `item.data.color`.
  2. Serialization re-appends the comment.
  3. Full board round-trip is byte-identical for boards with and without colors.
  4. Lane heading color: same parse/serialize guarantees.
  5. Card with color + tags + dates coexists correctly.
- UI rendering verified manually: assign colors, reload Obsidian, inspect markdown, rename column, move card across columns, light/dark theme.

## Install / verification

- `yarn build` produces `main.js`, `manifest.json`, `styles.css`.
- Copy to vault's `.obsidian/plugins/enhanced-kanban/` (vault chosen at install time).

## Out of scope (v0.1, deliberately deferred)

- Rule-based / automatic colors (tag → color, date → color rules beyond upstream's existing features).
- Card/column style switcher setting (strip vs tint vs dot).
- Multiple colors per card.
- Custom hex colors.

## Design decisions log

- Color source: manual per-card pick (rules maybe later).
- Card style: left strip (chosen over background tint, top label bar, corner dot).
- Column style: header tint (chosen over whole-column tint, top border).
- Palette: curated only (chosen over curated+custom and free picker).
- Storage: hidden comment on card/heading line (chosen over frontmatter map — rename-safe; and over visible token — no clutter).
- Approach: fork + rename (chosen over DOM-patching companion plugin and upstream PR).
