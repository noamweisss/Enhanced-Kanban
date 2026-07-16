import { Menu } from 'obsidian';

import { EK_PALETTE } from './palette';

export function addEkColorSwatches(
  menu: Menu,
  current: string | undefined,
  onSelect: (slug: string | null) => void
) {
  menu.addSeparator();
  menu.addItem((item) => {
    const frag = createFragment();
    const row = frag.createDiv({ cls: 'ek-color-row' });

    const addSwatch = (slug: string | null, hex: string | null, label: string) => {
      const cls = ['ek-color-swatch'];
      if (slug === null) cls.push('ek-color-none');
      if ((current ?? null) === slug) cls.push('is-active');

      const swatch = row.createDiv({ cls: cls.join(' '), attr: { 'aria-label': label } });
      if (hex) swatch.style.setProperty('--ek-color', hex);
      swatch.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        onSelect(slug);
        menu.hide();
      });
    };

    EK_PALETTE.forEach((color) => addSwatch(color.slug, color.hex, color.label));
    addSwatch(null, null, 'None');

    item.setTitle(frag);
  });
}
