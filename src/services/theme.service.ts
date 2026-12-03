export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'markdown-theme';
export const THEME_MEDIA_QUERY = '(prefers-color-scheme: dark)';

export const THEME_COLORS: Record<Theme, string> = {
  light: '#eeeeee',
  dark: '#080808',
};

export interface ThemeStorage {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

export interface ThemeRoot {
  dataset: { theme?: string };
  style: { colorScheme: string };
}

export function is_theme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark';
}

export function theme_from_system(prefers_dark: boolean): Theme {
  return prefers_dark ? 'dark' : 'light';
}

export function resolve_theme(stored: string | null, prefers_dark: boolean): Theme {
  return is_theme(stored) ? stored : theme_from_system(prefers_dark);
}

export function next_theme(theme: Theme): Theme {
  return theme === 'dark' ? 'light' : 'dark';
}

export function theme_toggle_label(theme: Theme): string {
  return theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
}

export function read_stored_theme(storage: ThemeStorage): Theme | null {
  try {
    const value = storage.getItem(THEME_STORAGE_KEY);
    return is_theme(value) ? value : null;
  } catch {
    return null;
  }
}

export function persist_theme(storage: ThemeStorage, theme: Theme): void {
  try {
    storage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // A blocked storage must not prevent the theme from switching in memory.
  }
}

export function apply_theme(root: ThemeRoot, theme: Theme): void {
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
}
