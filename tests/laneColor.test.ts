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
  '## Capped (5) <!--ek-color:pink-->',
  '',
  '- [ ] Card two',
  '',
  '',
  '## Plain',
  '',
  '- [ ] Card three',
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
