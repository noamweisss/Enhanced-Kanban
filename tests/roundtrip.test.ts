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
  '## Done',
  '',
  '- [x] Card three',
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
