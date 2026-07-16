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
