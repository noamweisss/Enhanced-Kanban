// First strong directional character decides text direction, mirroring how
// browsers resolve dir="auto" (Unicode UAX #9 P2/P3, simplified).
// RTL ranges: Hebrew, Arabic, Syriac, Arabic Supplement, Thaana, NKo,
// Samaritan..Arabic Extended-A, Hebrew/Arabic presentation forms.
const STRONG_RTL = new RegExp(
  '[\\u0590-\\u05FF\\u0600-\\u06FF\\u0700-\\u074F\\u0750-\\u077F\\u0780-\\u07BF' +
    '\\u07C0-\\u07FF\\u0800-\\u08FF\\uFB1D-\\uFB4F\\uFB50-\\uFDFF\\uFE70-\\uFEFF]'
);
// Strong LTR: basic Latin letters, Latin-1/extended, Greek, Cyrillic.
const STRONG_LTR = new RegExp('[A-Za-z\\u00C0-\\u024F\\u0370-\\u03FF\\u0400-\\u04FF]');

export function ekIsRtlText(text: string): boolean {
  for (const char of text) {
    if (STRONG_RTL.test(char)) return true;
    if (STRONG_LTR.test(char)) return false;
  }
  return false;
}
