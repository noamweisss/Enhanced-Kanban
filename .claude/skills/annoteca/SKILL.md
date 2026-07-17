---
name: annoteca-comments
description: Read, reply to, create, and resolve Annoteca feedback comments stored as HTML markers in markdown files. Use when asked to review a note, address comments, reply to feedback, or annotate a document in a vault that contains Annoteca markers.
annoteca-skill-version: 3
---

# Annoteca comment markers

Annoteca stores feedback comments inline in markdown files as HTML comments. The file is the API: read and edit the file directly; no plugin API, MCP server, or other tooling is needed. The plugin re-parses on file change and surfaces your edits to the reviewer.

Find every marker with this stable regex:

```
<!--\s*annoteca/[a-z][a-z0-9-]*\s*:[\s\S]*?-->
```

## Marker grammar

Single-line comment:

```markdown
Some prose being reviewed. <!-- annoteca/clarify: which products? -->
```

Multi-line comment with metadata, a thread, and a resolution:

```markdown
The Q3 forecast assumes a hiring freeze through December.
<!-- annoteca/tone: too blunt for the board deck
[id=a3b9c2x7]
[date=2026-05-23T09:12:00]
[author=reviewer]
[anchor=assumes a hiring freeze through December]
[reply ai 2026-05-23T09:15:30]: Consider "reflects current headcount planning through December."
[reply reviewer 2026-05-24T08:40:00]: Better. Softening it.
[resolved reviewer 2026-05-25T16:20:00]: reworded the assumption
-->
```

Structured lines sit at the END of the comment, after all body text, one per line, in this order: `[id=]`, `[date=]`, `[author=]`, `[anchor=]`, then `[reply ...]` lines oldest first, then at most one `[addressed ...]` line (with its optional `annoteca-original` fence), then at most one `[resolved ...]` line.

Field rules (match these exactly; the plugin's parser enforces them):

- Category: lowercase letters, digits, single dashes; starts with a letter; never `reply`, `resolved`, `id`, `date`, or `author`.
- Author: one token, max 32 chars, no spaces and none of `]` `<` `>`. The human reviewer in this vault signs comments as `Noam`. Pick a different tag for yourself (for example `claude` or `ai`).
- Date/timestamp: `YYYY-MM-DDTHH:MM:SS` (the current local date and time; seconds optional). **Always stamp the current time, not a date alone.** The panel sorts a thread by these stamps on read, and a date-only stamp sorts to the very start of its day, so a date-only reply jumps ahead of every timestamped reply made earlier the same day. Date-only stamps still parse (older markers), but new lines you write must carry the time so a fast human/AI back-and-forth stays in order.
- id: 8 lowercase base36 chars (`a3b9c2x7`), unique in the vault. Generate one for comments you create.
- Anchor: single line, max 80 chars, no `]` or newlines. Quote of the text the comment refers to. Optional.
- Reply: `[reply <author> <timestamp>]: <inline markdown>`.
- Addressed: `[addressed <author> <timestamp>]: <note>`, at most one, after the replies and before any `[resolved ...]` line. It means "I applied an edit; the reviewer still needs to accept, revise, or reject." When the edit *replaced* prose, store the verbatim old text in a fenced `annoteca-original` block on the lines directly after the `[addressed ...]` line so the reviewer can reject and auto-revert.
- Resolved: `[resolved <author> <timestamp>]: <optional note>`.

## What to do

- **Reply to a comment**: append a `[reply <you> <now>]: ...` line as the last line before `-->` (after existing replies, before any `[addressed ...]` or `[resolved ...]` line), where `<now>` is the current `YYYY-MM-DDTHH:MM:SS` timestamp. Never rewrite the original body or others' replies.
- **Address a comment with a small in-place tweak**: edit the passage the comment points at (use the `[anchor=]` quote to locate it), then reply in the thread saying what you changed and why. Leave the rest of the document byte-for-byte untouched.
- **Address a comment by replacing the passage**: this is the lossless flow. (1) Replace the anchored passage with your new text. (2) Leave the marker at the **head** of the new text (markers lead the text they concern). (3) Inside the marker, add an `[addressed <you> <now>]: <what you changed and why>` line (`<now>` = the current timestamp); on the line directly after it open a fenced block tagged `annoteca-original`, put the verbatim text you replaced on its own line(s), then close the fence. Keep the original `[anchor=]` line as-is; it is the historical record of what was commented on. Do not mark the comment resolved; the reviewer decides accept / revise / reject. See the worked example below.
- **Create a comment**: insert a marker at the **start** of the passage it concerns (the prose it is about follows the marker), with your category choice, an id, the current `YYYY-MM-DDTHH:MM:SS` timestamp, and your author tag.
- **Resolve a comment**: ONLY when the user explicitly asks. Append one `[resolved <you> <now>]: <note>` line (`<now>` = the current timestamp). **Never resolve a comment unprompted** (rationale: resolution is the reviewer's decision; resolving feedback the reviewer has not signed off on destroys the review loop this format exists to protect).
- **Never delete a marker.** Do not remove a marker to "clean up", and never resolve by rewriting the file so the markers disappear (rationale: the markers are the audit trail; deleting them silently discards the conversation and the reviewer's pending decisions). Removal happens only when the user explicitly asks to delete a specific comment.

### Addressing by replacement: worked example

After replacing the passage, the marker leads the new prose and the verbatim old text lives in the fence. The `annoteca-original` fence open and close lines start at the left margin inside the comment (not indented), or the plugin will not recognize them:

````markdown
<!-- annoteca/clarify: hedging
[id=6raa4103]
[date=2026-06-20T11:30:00]
[anchor=it landed as a shock]
[addressed claude 2026-06-20T11:32:10]: removed the hedging
```annoteca-original
It landed as a shock.
```
--> The discovery reframed the passage entirely.
````

## Categories in this vault

Treat the category as a typed hint about the kind of feedback.

| Category | Meaning |
| --- | --- |
| `uncategorized` | Uncategorized |
| `decision-needed` | Decision needed |
| `risk` | Risk |
| `opportunity` | Opportunity |
| `follow-up` | Follow-up |
| `clarify` | Clarify |
