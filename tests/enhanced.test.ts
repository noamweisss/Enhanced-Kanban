import { appendEkColor, ekColorComment, extractEkColor } from 'src/enhanced/colorComment';
import { EK_PALETTE, ekColorToHex } from 'src/enhanced/palette';
import { ekIsRtlText } from 'src/enhanced/rtl';
import { describe, expect, it } from 'vitest';

describe('palette', () => {
  it('has the 10 spec slugs', () => {
    expect(EK_PALETTE.map((c) => c.slug)).toEqual([
      'red',
      'orange',
      'yellow',
      'green',
      'teal',
      'blue',
      'purple',
      'pink',
      'gray',
      'brown',
    ]);
  });

  it('maps slugs to hexes and unknown slugs to undefined', () => {
    expect(ekColorToHex('red')).toMatch(/^#[0-9a-f]{6}$/);
    expect(ekColorToHex('nope')).toBeUndefined();
    expect(ekColorToHex(undefined)).toBeUndefined();
  });
});

describe('ekIsRtlText', () => {
  it('detects Hebrew as RTL', () => {
    expect(ekIsRtlText('לתקן את הבאג')).toBe(true);
  });

  it('detects Arabic as RTL', () => {
    expect(ekIsRtlText('إصلاح الخطأ')).toBe(true);
  });

  it('detects English as LTR', () => {
    expect(ekIsRtlText('Fix login bug')).toBe(false);
  });

  it('uses first strong directional character (leading digits/symbols skipped)', () => {
    expect(ekIsRtlText('123 בדיקה')).toBe(true);
    expect(ekIsRtlText('123 test')).toBe(false);
    expect(ekIsRtlText('"שלום" world')).toBe(true);
    expect(ekIsRtlText('hello שלום')).toBe(false);
  });

  it('empty or neutral-only text is LTR', () => {
    expect(ekIsRtlText('')).toBe(false);
    expect(ekIsRtlText('123 !?')).toBe(false);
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
