# Enhanced Kanban — Project Backlog

Date: 2026-07-16. Compiled from deep research across: the upstream issue tracker (obsidian-community/obsidian-kanban, sorted by reactions/comments), ~425 GitHub forks and derivatives, the Obsidian community-plugin ecosystem (CardBoard, Task Board, Task List Kanban, Bases-kanban plugins, TaskNotes, Folia, Kanban Pro…), mainstream/OSS kanban tools (Trello, Linear, Jira, GitHub Projects, Notion, Focalboard, WeKan, Kanboard, Vikunja, KanbanFlow…), the Obsidian forum, and Reddit/community sentiment (via search synthesis; Reddit blocks direct crawling — GitHub 👍 counts on upstream issues are used as the demand proxy throughout).

Demand = 👍 reactions on upstream issues unless noted. Effort: **S** = display-layer / small parse change, **M** = feature with settings + serialization, **L** = architectural.

---

## Strategic picture

1. **Upstream is abandoned and users know it.** Last release ~May 2024, 532 open issues, plugin listing says "looking for new maintainers", issues [#1157](https://github.com/obsidian-community/obsidian-kanban/issues/1157) / [#1182](https://github.com/obsidian-community/obsidian-kanban/issues/1182) ask for a successor. *A visibly maintained fork is itself the most-wanted feature.* Several rival forks already exist (Kanban Plus, Trietment) — being the best one is a race in progress.
2. **The color features shipped in v0.1 sit on real demand** ([#108](https://github.com/obsidian-community/obsidian-kanban/issues/108) 21👍 "planned" since 2021, [#755](https://github.com/obsidian-community/obsidian-kanban/issues/755) 9👍, plus multiple forum CSS-snippet threads). The unclaimed half is **rule-based auto-coloring** (by tag / due state / priority) — upstream's own dead "Rules / Automation" milestone.
3. **The single biggest ask is embedding** ([#4](https://github.com/obsidian-community/obsidian-kanban/issues/4), 247👍 — an order of magnitude above everything else): render an interactive board inside a normal note.
4. **The ecosystem's center of gravity is shifting to Bases** (property-driven boards, note-per-card, 4+ new plugins in ~6 months). Competing on vault-wide query boards means fighting Obsidian's native roadmap. The single-file markdown format's strengths — zero setup, portable, byte-stable, cards are just list items — are what this fork's round-trip invariant protects. Best play: add metadata/automation/interop power **without abandoning the single-file model**, and cherry-pick query features as optional "smart" additions.
5. **Every popular CSS snippet is a pre-validated feature request**: tag colors, date colors, board zoom, card separation, board backgrounds, Notion-style restyles.

---

## Priority shortlist (recommended order of attack)

**Tier 1 — cheap wins, big goodwill (next few releases)**

| Item | Why first |
|---|---|
| Never lose card edits (commit on blur/click-away/drag) | Top papercut, ~31👍 aggregate, trivially small |
| Rule-based auto-color: color by tag / due state / priority | Extends the fork's core feature; upstream promised & never shipped |
| Completion date stamp on done/check | ~34👍, tiny serializer change, unlocks analytics later |
| WIP limits + card count per column | Popular across 8 mainstream tools, cheap (settings footer + badge) |
| Subtask progress badge (☑ 2/5) on card face | 16👍 + universal in other tools; nested `- [ ]` already parse |
| Filter board by tag (hide non-matching) | 25👍 + "what's the point of tags" complaints; search already exists, add hide mode |
| Obsidian 1.9+ UI compat & mobile drag sensitivity fixes | Maintenance signal; forks exist just for these patches |

**Tier 2 — differentiators (medium effort)**

- Automation rules catalog ("when card moves to lane X: check / stamp date / add tag / archive / move to top")
- Auto-archive done cards after N days (absorbs the standalone Kanban Archiver plugin)
- Sort lane by due date / priority / A-Z (one-shot command, preserves file-order philosophy)
- Saved filter chips / named views per board
- Card descriptions (body text under title, fold long cards)
- Tasks-plugin interop mode (emoji dates, completion sync, custom checkbox states)
- Keyboard navigation + single-key card actions (Kanban Plus proved it works in this codebase)
- Lane → linked-note frontmatter sync (absorbs Kanban Status Updater plugin)

**Tier 3 — big bets (architectural)**

- Embed interactive board (or single lane) in a note (`![[board]]` / code block) — the 247👍 ask
- Swimlanes (115👍) — start with virtual "group-by" lanes (tag/metadata-driven, no format change)
- Calendar view of dated cards
- Smart columns fed by vault queries (optional, coexisting with manual lanes)

---

## Full backlog by category

### A. Colors & appearance (home turf — extend the moat)

- **Auto-color rules** — color cards/lanes by rule: tag → color, overdue/due-soon → color, priority → color. Computed at render time, nothing stored (Jira model). Demand: #108 21👍, #651 9👍, forum snippet threads (58212, 94177). Prior art: Jira query-driven colors, CardBoard urgency colors, Hans Kanban property colors, Kanban Plus hashtag colors. **Effort: M** (rules in settings footer + hydrate-time evaluation; rendering plumbing exists).
- **Named labels** — evolve single card color into named colored labels (Trello-style chips), filterable. Demand: universal in all 17 surveyed tools. **Effort: M**.
- **Custom palette editor** — settings UI to edit the 10 palette slugs' hex values (today requires editing `palette.ts`). **Effort: S**.
- **Per-tag pill colors that actually work** — upstream's tag-color setting is reportedly broken/limited (#739 10👍). Fix + extend. **Effort: S**.
- **Card cover images / banners** — first embedded image in card renders as top banner. Demand: Trello envy (xda article), #covers in Trietment (`[cover:: [[img]]]`), Base Board, Bases cards view. **Effort: M**.
- **Card density / board zoom** — per-board compact/normal/detailed card size and zoom level. Demand: forum 90482 (CSS `transform: scale()` hack thread), 17082/141 (per-board font size), Taiga zoom slider, Notion card sizes. **Effort: S**.
- **Visual card separation & board restyle presets** — better default card borders/spacing; optional Notion-look preset. Demand: forum 67356, 50362, 73923 (popular restyle snippets). **Effort: S**.
- **Board background (color/image)** — Trello-style. Demand: forum 47248 workaround thread. **Effort: S**.
- **Card aging** — untouched cards fade/desaturate progressively (Trello Card Aging power-up, Kanboard). Needs last-touched stamp (see automation stamps). **Effort: S** once stamps exist.
- **Per-lane CSS hooks** — `data-title` attribute on lanes for user snippets (mrdonado fork shipped this in 1 commit). **Effort: S**.
- **Per-column width** — drag column edge to resize individual lanes (Hans Kanban). Pairs with existing lane-width setting. **Effort: M**.

### B. Editing UX & reliability (goodwill engine)

- **Commit edits on blur/click-away/drag** — never silently discard typed text. Demand: #1032 19👍 + #727 12👍 + #1100 + #1091 + #1079 (~46 aggregate, top complaint cluster). Prior art: Dhruv-0-Arora fork fixed it. **Effort: S**.
- **Undo/redo in board view** — Ctrl+Z for moves/deletes/edits. Demand: #472. Prior art: Nullboard keeps 50 revisions; Linear. **Effort: M** (StateManager already funnels mutations — snapshot stack fits there).
- **Fold long cards** — truncate with expand-on-click (#364 8👍). **Effort: S**.
- **Markdown line breaks instead of `<br>`** — keep files clean outside the plugin (#792 8👍). Careful: round-trip invariant. **Effort: M**.
- **Don't eat frontmatter / silent save failures** — #355, #985, #1123 data-loss class bugs; deterministic serialization already helps, audit the save path. **Effort: M**.
- **Kanban↔markdown view switching robustness** — #644/#732 view-mode fragility, forum 105447 "board changed to list". **Effort: M**.
- **Startup performance** — #1209 slow plugin load; dsebastien: "scales to a few hundred tasks, no further". Lazy-parse boards, virtualize long lanes. **Effort: L**.
- **Obsidian 1.9+ UI compat** — scrollbar/border-radius glitches (#1183/#1186; stellacube fork is just these patches). **Effort: S**.

### C. Cards: content & metadata

- **Subtask progress on card face** — render nested `- [ ]` items with ☑ 2/5 badge or progress bar; check them off from the board; optional auto-hide of checked items. Demand: #674 16👍, forum 60397; universal elsewhere (Trello, WeKan, Trietment, Task Genius). **Effort: M**.
- **Card descriptions** — body text under the title without creating a note (Trello-style). Demand: #239 17👍 + #94 11👍 (~28). Multi-line already half-exists via `<br>`; render first line as title, rest as collapsible body. **Effort: M**.
- **Custom checkbox states** — stop normalizing `[/]`, `[!]`, `[>]` away; render themed states (ITS/Minimal). Demand: #554 18👍; Progress Tracker plugin exists to fight this. **Effort: M** (parser + round-trip care).
- **Priorities** — first-class priority token (`!p1`…) with icon, sort hook, and auto-color rule; user-definable names/colors (Trietment). Demand: Linear/Jira/Tasks parity; Dhruv fork, Konbini. **Effort: M**.
- **Estimates / story points** — numeric token per card, sum shown in column header (Dhruv fork Fibonacci picker, Linear, Kanboard). **Effort: M**.
- **Card relations** — `[[wiki-link]]` between cards with blocked-by semantics; blocked cards render dimmed/badged (Vikunja, Tasks dependencies, Kanban Action Planner). **Effort: L**.
- **Recurring cards** — checking a card with `repeat:` re-creates it (KanbanFlow/Kanboard model; Tasks recurrence doesn't work inside boards — mgmeyers discussion #189). **Effort: M**.
- **Snooze** — `snooze:date` hides card until date (Linear Triage). Solo-friendly, rare in Obsidian land. **Effort: M**.
- **Card templates** — pre-filled text/metadata when adding cards (#493 9👍; Trello). **Effort: M**.
- **Per-card time tracking / pomodoro** — stopwatch or pomodoro launched from card, minutes accumulate into a token (Planka, KanbanFlow; Alamion fork reads timekeep blocks from linked notes). Almost no Obsidian kanban has pomodoro-on-card. **Effort: M-L**.
- **Assignees** — for shared-vault users (carterleehaney fork). Low priority solo. **Effort: S**.
- **Remove-buttons on card chips** — X-with-confirm on date/tag chips (mrdonado fork). **Effort: S**.
- **Date polish** — days-remaining countdown, overdue red background, calendar picker on card (mrdonado + Dhruv forks). **Effort: S**.

### D. Board mechanics & layout

- **WIP limits** — per-lane max card count in settings footer; count/limit badge in header, red when exceeded. Demand: #373; 8 of 17 surveyed tools; Folia, Base Board, Kanban Action Planner all ship it. **Effort: S-M**.
- **Column count & sum badges** — live card count (upstream has basic count; add estimate sums, hide-toggle polish). **Effort: S**.
- **Swimlanes** — second grouping axis. Three proven models: (a) virtual group-by lanes from tag/metadata — no format change, Jira/Trietment model, easiest; (b) structural H1=swimlane/H2=column markdown (vitaliy-sharandin fork — backward compatible); (c) per-property lanes (Bases wave). Demand: #237 115👍/40💬, #2 all-time. **Effort: L** (start with model (a)).
- **Multi-row / wrapping lanes** — lanes wrap into rows instead of one long horizontal scroll (#193 20👍; chandreshkkhatri fork; masonry ask forum 48106). **Effort: M**.
- **Vertical layout / list view** — stacked lanes for sidebar & mobile (#103, #562; Roharui fork did it with a lane-direction setting in 1 commit). **Effort: M**.
- **Collapse / hide / pin lanes** — collapse to slim bar exists upstream; add hide-entirely and pin-while-scrolling (#629, #302). **Effort: S-M**.
- **Sort lane command** — one-shot "sort by due date / priority / A-Z" that rewrites order (file order stays the source of truth — honest markdown version of auto-sort). Demand: #567 12👍, #894, forum 105705. **Effort: S**.
- **Move card/lane to another board** — fuzzy-search modal, smart destination-lane pick, auto-inject frontmatter (#1054 9👍; Kanban Plus shipped exactly this, harvestable design). **Effort: M**.
- **Multiple named boards / board switcher** — header switcher across board files with counts (Trietment, Task List Kanban dashboard). **Effort: M**.
- **Initiatives / epics** — grouping level above cards with own archive/filters (ROGR3 fork; Height/Taiga). **Effort: L**.
- **Board templates** — "new board from template" command using template markdown files. **Effort: S**.

### E. Filtering & search

- **Tag filter** — click tag pills or a filter menu to hide non-matching cards (#503 25👍, #1038, #83; "what's the point of tags if you can't filter"). **Effort: M**.
- **Search hides instead of highlights** — mode toggle on existing search (#527). **Effort: S**.
- **Filter tokens** — `tag:x`, `due:<today`, `file:x` in the filter bar (Task List Kanban, CardBoard). **Effort: M**.
- **Saved filter chips / named views** — per-board saved filter+sort combos as one-click chips in header (Jira Quick Filters, Height smart lists, Kanban Pro saved views). **Effort: M**.
- **Multi-select + bulk actions** — shift-click cards, bulk move/color/tag/archive (Height, Task List Kanban, Kanban Action Planner). **Effort: M**.

### F. Automation (highest-leverage new category)

- **Rules catalog** — per-board declarative rules in settings footer, Kanboard-style fixed catalog (not free-form Butler): *on move to lane X* → check card / uncheck / stamp date / add-remove tag / move to top / archive. Covers #451 (14👍 auto-tag by lane), #463 (12👍 auto-move on check), #1057 (status mapping), #216 (auto-archive). Upstream's abandoned "Rules / Automation" milestone. **Effort: M-L** — one framework, many asks.
- **Completion date stamp** — auto `@{date}` (or ✅ emoji) when checked/moved to done lane (#309 22👍 + #685 12👍). **Effort: S**.
- **Auto-archive done cards after N days** — with completion timestamps; archive-only-completed (mega-thread ask). The standalone Kanban Archiver plugin exists solely for this — absorb it. **Effort: M**.
- **Column enter/exit stamps** — opt-in hidden timestamp on move (Kanboard/Jira model). Enables time-in-lane, card aging, and analytics later. Could reuse the `<!--ek-…-->` comment mechanism. **Effort: M**.
- **Check ⇄ done-lane bidirectional sync** — checking a card moves it to the done lane; dragging to done checks it (upstream has half). **Effort: S**.
- **Lane → note frontmatter sync** — card containing `[[Note]]` moves lane → write lane name into that note's `status` property (absorbs Kanban Status Updater plugin; forum 23882 wants folder-move too). Makes boards queryable by Dataview/Bases. **Effort: M**.
- **Due-date reminders** — notify on due cards, or emit dates in a format obsidian-reminder / Tasks understand (uphy/obsidian-reminder#30 breakage). **Effort: M**.

### G. Views & embedding

- **Embed board in a note** — interactive board (or single lane, or filtered slice) rendered in any note via `![[board]]` or a code block. Demand: **#4, 247👍/52💬 — the #1 ask of all time**, plus #21, forum 36867/98562. Prior art: Kanban Pro embeds via code block. **Effort: L** (view lifecycle outside the leaf; big payoff).
- **Embed in Canvas** — interactive board as canvas node (#694 + #767, ~22👍). **Effort: L** (likely falls out of embed work).
- **Calendar view** — month/week of dated cards as an alternate view mode next to board/table (#991; Trietment and "Kanban 2.0" lead with it; Kanban Pro exports .ics instead). **Effort: L**.
- **Dashboard / board stats pane** — cards per lane/color/tag, overdue count, throughput if stamps exist (Trello Dashboard, Kanban Pro dashboard). **Effort: M**.
- **Multi-board rollup** — one master view aggregating several board files (forum 98562). **Effort: L**.
- **Analytics** — time-in-lane, median days-to-done, cumulative flow — derivable once column stamps exist (Kanboard/KanbanFlow). **Effort: M-L**, after stamps.
- **Export board to PDF/image** (#474). **Effort: M**.

### H. Query-driven / dynamic boards (big bet — weigh against Bases)

- **Smart columns** — a lane fed by a vault query (tag/folder/checkbox-status), coexisting with manual lanes in the same board file. Demand: #345 66👍, #85 33👍, #467, forum 59512 — the reason CardBoard/Task Board/Bases-kanban exist. Caution: this is where Obsidian Bases is headed natively. **Effort: L**.
- **Date auto-columns** — Today / Tomorrow / Overdue / Undated computed lanes (CardBoard's signature). **Effort: L** (subset of smart columns).
- **Dataview render inside cards** — let ```dataview blocks render in card content (#550, 17💬 long-standing). **Effort: M**.

### I. Interop (cheap, high leverage)

- **Tasks-plugin interop mode** — optional emoji date output (`📅 YYYY-MM-DD`), completion-date sync (`✅`), respect custom statuses, don't break recurrence text. Demand: #548 18👍 + #969 (18💬) + #761 + #1125 + forum 56018 — "the #1 friction point" (~50👍 aggregate). ljz3 fork prototyped the date part. Makes cards visible to Tasks queries, Time Ruler, Day Planner, calendars. **Effort: M**.
- **Public API** — expose read/mutate board operations for other plugins/scripts (#565 12👍). Cheap once StateManager ops are named. **Effort: M**.
- **iCal export** — dated cards → .ics feed (Kanban Pro). **Effort: M**.
- **Full Calendar / Big Calendar bridges** — "copy card to calendar" command (Kanban Plus shipped this). **Effort: M**.
- **GitHub issues sync** — issues as cards (#323 13👍; Kanban Pro pro-tier). Niche; late. **Effort: L**.
- **Natural-language quick-add** — global command: type `fix roof !p1 #home @tomorrow`, card lands in a chosen board/lane without opening it (Trello/Linear/Height; TaskNotes NL parsing). **Effort: M**.

### J. Keyboard & power-user

- **Full keyboard navigation** — arrow-key focus between cards/lanes, visible focus ring, auto-scroll (Kanban Plus shipped the full design in this same codebase: Enter=edit, a=add, d=delete, j/k=reorder, ?=help). Demand: #481, accessibility. **Effort: M** (proven feasible).
- **Triage mode** — one-card-at-a-time backlog review flow (Kanban Action Planner's standout). Distinctive. **Effort: M**.
- **Quick-add per column** — "+" that pre-fills the lane context (Bases-kanban table stakes). Upstream has basic add; polish + shortcut. **Effort: S**.

### K. Mobile

- **Drag sensitivity & scroll speed** — #1166 ("lists fly by too fast"), #1110; mrdonado fork slowed drag-scroll. **Effort: S**.
- **Panning shouldn't activate links** — #702 (7👍, Android). **Effort: S**.
- **Add-card reachable on long lanes** — #665 (iOS). **Effort: S**.
- **Flat menus on touch** — non-nested menus on mobile/tablet (Kanban Plus). **Effort: S**.
- Competitor taskforge.md markets literally against this plugin's mobile story ("read-only with limited drag and drop") — a solid mobile pass is a marketable differentiator.

### L. Meta / project

- **Triage the upstream backlog** — cherry-pick fixes from 532 open issues + 31 open PRs; publicly note "fixed in Enhanced Kanban" on high-👍 issues (tasteful, once stable). Maintenance visibility is the fork's #2 asset after colors.
- **Watch rival forks for harvestable commits** — Kanban Plus (keyboard/cross-file/calendar), Trietment (swimlanes/calendar), vitaliy-sharandin (structural swimlanes), mrdonado & Dhruv (papercut fixes). All MIT.
- **Community-store publication decision** — currently unpublished; the maintainer-vacuum window won't stay open forever.
- **Localization** — Trietment ships EN/NL; upstream has i18n scaffolding.
- **Round-trip invariant as marketing** — Kanban Pro surfaces a "board validator" as a user feature; the fork's byte-identical guarantee is a trust story worth a README section (sync-conflict thread forum 94732 shows why it matters).

---

## Source appendix

- Upstream issues: https://github.com/obsidian-community/obsidian-kanban/issues (all `#N` references above).
- Forks: [geetduggal Kanban Plus](https://github.com/geetduggal/obsidian-kanban), [trietment](https://github.com/trietment/obsidian-kanban), [vitaliy-sharandin swimlanes](https://github.com/vitaliy-sharandin/obsidian-kanban-swimlanes), [ROGR3 better-obsidian-kanban](https://github.com/ROGR3/better-obsidian-kanban), [Dhruv-0-Arora](https://github.com/Dhruv-0-Arora/obsidian-kanban), [mrdonado](https://github.com/mrdonado/obsidian-kanban), [Alamion timekeep](https://github.com/Alamion/obsidian-kanban-timekeep), [ljz3 tasks-compatibility](https://github.com/ljz3/obsidian-kanban-tasks-compatibility), [Roharui vertical](https://github.com/Roharui/obsidian-kanban-vertical), [blendonl mkanban](https://github.com/blendonl/obsidian-mkanban).
- Neighbor plugins: [Kanban Pro](https://github.com/icarian-systems/kanban-pro-plugin), [Task List Kanban](https://github.com/erikars/task-list-kanban), [CardBoard](https://github.com/roovo/obsidian-card-board), [Task Board](https://github.com/tu2-atmanand/Task-Board), [Base Board](https://github.com/mderazon/obsidian-base-board), [Kanban Action Planner](https://github.com/dsebastien/obsidian-kanban-action-planner), [TaskNotes](https://github.com/callumalpass/tasknotes), [Folia](https://github.com/stavarengo/folia-kanban), [Kanban Status Updater](https://github.com/ankit-kapur/obsidian-kanban-status-updater-plugin), [Tasks](https://github.com/obsidian-tasks-group/obsidian-tasks).
- Forum: threads referenced by ID at forum.obsidian.md (e.g. `/t/…/101593` Bases kanban view, `/t/…/56018` Tasks+Kanban friction, `/t/…/17082` plugin mega-thread).
- Tools: Trello, Linear, Jira, GitHub Projects, Notion, Asana, Monday, Height, Focalboard, Planka, WeKan, Vikunja, Kanboard, Taiga, Nullboard, KanbanFlow docs (links in research notes).
