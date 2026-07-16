export const EK_COLOR_COMMENT_RE = /<!--ek-color:([a-z]+)-->/;
const EK_COLOR_STRIP_RE = /[ \t]*<!--ek-color:[a-z]+-->/;

export function ekColorComment(slug: string): string {
  return `<!--ek-color:${slug}-->`;
}

export function extractEkColor(text: string): { text: string; color?: string } {
  const match = text.match(EK_COLOR_COMMENT_RE);
  if (!match) return { text };
  return {
    text: text.replace(EK_COLOR_STRIP_RE, ''),
    color: match[1],
  };
}

export function appendEkColor(text: string, color: string | undefined): string {
  if (!color) return text;
  const newlineIdx = text.indexOf('\n');
  if (newlineIdx === -1) return `${text} ${ekColorComment(color)}`;
  return `${text.slice(0, newlineIdx)} ${ekColorComment(color)}${text.slice(newlineIdx)}`;
}
