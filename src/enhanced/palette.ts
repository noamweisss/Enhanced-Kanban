export interface EnhancedColor {
  slug: string;
  label: string;
  hex: string;
}

export const EK_PALETTE: EnhancedColor[] = [
  { slug: 'red', label: 'Red', hex: '#e2554d' },
  { slug: 'orange', label: 'Orange', hex: '#e8863c' },
  { slug: 'yellow', label: 'Yellow', hex: '#dfaf30' },
  { slug: 'green', label: 'Green', hex: '#5cae53' },
  { slug: 'teal', label: 'Teal', hex: '#3aa8a0' },
  { slug: 'blue', label: 'Blue', hex: '#4a90d9' },
  { slug: 'purple', label: 'Purple', hex: '#8c68d8' },
  { slug: 'pink', label: 'Pink', hex: '#d861a8' },
  { slug: 'gray', label: 'Gray', hex: '#8a8a8a' },
  { slug: 'brown', label: 'Brown', hex: '#a0715c' },
];

const bySlug = new Map(EK_PALETTE.map((c) => [c.slug, c.hex]));

export function ekColorToHex(slug: string | undefined): string | undefined {
  if (!slug) return undefined;
  return bySlug.get(slug);
}
