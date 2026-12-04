import { useCallback, useEffect, useState } from 'react';

export type Palette = 'teal' | 'indigo' | 'plum' | 'forest';

export const PALETTES: { id: Palette; label: string; note: string; swatch: string; swatchDark: string }[] = [
  { id: 'teal', label: 'Teal', note: 'tenang, seperti alat analis', swatch: '#0f6b5f', swatchDark: '#57b7a5' },
  { id: 'indigo', label: 'Indigo', note: 'formal, kontras tinggi', swatch: '#33458c', swatchDark: '#8fa2e8' },
  { id: 'plum', label: 'Plum', note: 'hangat, editorial', swatch: '#7a2e4d', swatchDark: '#d98baf' },
  { id: 'forest', label: 'Forest', note: 'membumi, rendah cahaya', swatch: '#47601f', swatchDark: '#a6c46a' },
];

const KEY = 'palette';

export function usePalette(): {
  palette: Palette;
  setPalette: (next: Palette) => void;
} {
  const [palette, setPaletteState] = useState<Palette>(() => {
    const stored = localStorage.getItem(KEY);
    return PALETTES.some((entry) => entry.id === stored) ? (stored as Palette) : 'teal';
  });

  useEffect(() => {
    document.documentElement.dataset.palette = palette;
    localStorage.setItem(KEY, palette);
  }, [palette]);

  const setPalette = useCallback((next: Palette) => setPaletteState(next), []);

  return { palette, setPalette };
}
