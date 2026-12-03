import { useEffect, useState } from 'react';
import {
  apply_theme,
  next_theme,
  persist_theme,
  read_stored_theme,
  THEME_COLORS,
  THEME_MEDIA_QUERY,
  theme_from_system,
  type Theme,
} from '../services/theme.service';

function get_storage(): Storage | null {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function get_system_theme(): Theme {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return 'light';
  }

  return theme_from_system(window.matchMedia(THEME_MEDIA_QUERY).matches);
}

function update_theme_color(theme: Theme) {
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', THEME_COLORS[theme]);
}

export function useTheme() {
  const [preference, set_preference] = useState<Theme | null>(() => {
    const storage = get_storage();
    return storage ? read_stored_theme(storage) : null;
  });
  const [system_theme, set_system_theme] = useState<Theme>(get_system_theme);
  const theme = preference ?? system_theme;

  useEffect(() => {
    apply_theme(document.documentElement, theme);
    update_theme_color(theme);
  }, [theme]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    const matcher = window.matchMedia(THEME_MEDIA_QUERY);

    function handle_change(event: MediaQueryListEvent) {
      set_system_theme(theme_from_system(event.matches));
    }

    matcher.addEventListener('change', handle_change);

    return () => {
      matcher.removeEventListener('change', handle_change);
    };
  }, []);

  function toggle_theme() {
    const next = next_theme(theme);
    set_preference(next);

    const storage = get_storage();

    if (storage) {
      persist_theme(storage, next);
    }
  }

  return { theme, toggle_theme };
}
