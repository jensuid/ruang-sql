import { useCallback, useEffect, useState } from 'react';

export type ThemeSetting = 'light' | 'dark' | 'system';

const KEY = 'theme';

function resolve(setting: ThemeSetting): 'light' | 'dark' {
  if (setting !== 'system') return setting;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function useTheme(): {
  setting: ThemeSetting;
  resolved: 'light' | 'dark';
  toggle: () => void;
} {
  const [setting, setSetting] = useState<ThemeSetting>(() => {
    const stored = localStorage.getItem(KEY);
    return stored === 'light' || stored === 'dark' ? stored : 'system';
  });
  const [resolved, setResolved] = useState<'light' | 'dark'>(() => resolve(setting));

  useEffect(() => {
    const apply = () => {
      const next = resolve(setting);
      setResolved(next);
      document.documentElement.dataset.theme = next;
    };
    apply();
    localStorage.setItem(KEY, setting);
    if (setting !== 'system') return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [setting]);

  const toggle = useCallback(() => {
    setSetting(resolved === 'dark' ? 'light' : 'dark');
  }, [resolved]);

  return { setting, resolved, toggle };
}
