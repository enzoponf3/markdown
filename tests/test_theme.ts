import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ThemeToggleButton } from '../src/components/workspace/ThemeToggleButton';
import { Toolbar } from '../src/components/workspace/Toolbar';
import {
  apply_theme,
  is_theme,
  next_theme,
  persist_theme,
  read_stored_theme,
  resolve_theme,
  THEME_COLORS,
  THEME_STORAGE_KEY,
  theme_from_system,
  type ThemeRoot,
  type ThemeStorage,
} from '../src/services/theme.service';

function create_storage(
  initial: Record<string, string> = {},
  options: { fail?: boolean } = {},
): ThemeStorage & { entries: Map<string, string>; fail: boolean } {
  const entries = new Map(Object.entries(initial));

  return {
    entries,
    fail: options.fail ?? false,
    getItem(key) {
      if (options.fail) {
        throw new Error('Storage is blocked.');
      }

      return entries.get(key) ?? null;
    },
    setItem(key, value) {
      if (options.fail) {
        throw new Error('Storage is blocked.');
      }

      entries.set(key, value);
    },
  };
}

function create_root(): ThemeRoot {
  return { dataset: {}, style: { colorScheme: '' } };
}

describe('theme resolution', () => {
  it('recognizes only the supported themes', () => {
    expect(is_theme('light')).toBe(true);
    expect(is_theme('dark')).toBe(true);
    expect(is_theme('system')).toBe(false);
    expect(is_theme(null)).toBe(false);
  });

  it('prefers a stored theme over the system preference', () => {
    expect(resolve_theme('light', true)).toBe('light');
    expect(resolve_theme('dark', false)).toBe('dark');
  });

  it('follows the system preference when nothing valid is stored', () => {
    expect(resolve_theme(null, true)).toBe('dark');
    expect(resolve_theme(null, false)).toBe('light');
    expect(resolve_theme('sepia', true)).toBe('dark');
    expect(theme_from_system(true)).toBe('dark');
    expect(theme_from_system(false)).toBe('light');
  });

  it('toggles between light and dark', () => {
    expect(next_theme('light')).toBe('dark');
    expect(next_theme('dark')).toBe('light');
  });
});

describe('theme persistence', () => {
  it('reads a stored theme from storage', () => {
    const storage = create_storage({ [THEME_STORAGE_KEY]: 'dark' });

    expect(read_stored_theme(storage)).toBe('dark');
  });

  it('ignores missing or invalid stored values', () => {
    expect(read_stored_theme(create_storage())).toBeNull();
    expect(read_stored_theme(create_storage({ [THEME_STORAGE_KEY]: 'sepia' }))).toBeNull();
  });

  it('writes the theme under the shared storage key', () => {
    const storage = create_storage();

    persist_theme(storage, 'dark');

    expect(storage.entries.get(THEME_STORAGE_KEY)).toBe('dark');
  });

  it('stays usable when storage is unavailable', () => {
    const storage = create_storage({}, { fail: true });

    expect(read_stored_theme(storage)).toBeNull();
    expect(() => persist_theme(storage, 'light')).not.toThrow();
  });
});

describe('applying a theme', () => {
  it('marks the root element with the theme and color scheme', () => {
    const root = create_root();

    apply_theme(root, 'dark');

    expect(root.dataset.theme).toBe('dark');
    expect(root.style.colorScheme).toBe('dark');
  });

  it('maps each theme to its browser chrome color', () => {
    expect(THEME_COLORS.light).toBe('#eeeeee');
    expect(THEME_COLORS.dark).toBe('#080808');
  });
});

describe('theme toggle button', () => {
  it('renders a labelled toolbar button with an icon', () => {
    const html = renderToStaticMarkup(createElement(ThemeToggleButton));

    expect(html).toContain('aria-label="Switch to dark theme"');
    expect(html).toContain('aria-pressed="false"');
    expect(html).toContain('button-ghost');
    expect(html).toContain('<svg');
  });

  it('is mounted inside the toolbar', () => {
    const noop = () => {};
    const html = renderToStaticMarkup(
      createElement(Toolbar, {
        title: 'Article',
        on_title_change: noop,
        save_error: null,
        on_new_article: noop,
        on_share: noop,
        on_export: noop,
        is_exporting: false,
        on_retry_save: noop,
        status_message: null,
      }),
    );

    expect(html).toContain('aria-label="Switch to dark theme"');
  });
});

describe('theme stylesheet', () => {
  const read_project_file = (relative_path: string) =>
    readFileSync(new URL(relative_path, import.meta.url), 'utf8');

  it('defines the required light and dark palettes', () => {
    const [light_section, dark_section] = read_project_file(
      '../src/styles/globals.css',
    ).split('[data-theme="dark"]');

    expect(light_section).toContain('--canvas: #eeeeee;');
    expect(light_section).toContain('--ink: #000000;');
    expect(light_section).toContain('--primary: hsl(350 90% 42%);');
    expect(light_section).toContain('--danger: hsl(0 72% 40%);');

    expect(dark_section).toContain('--canvas: hsl(0 0% 3%);');
    expect(dark_section).toContain('--ink: #ffffff;');
    expect(dark_section).toContain('--primary: hsl(350 90% 46%);');
    expect(dark_section).toContain('--primary-hover: hsl(350 90% 40%);');
    expect(dark_section).toContain('--danger: hsl(0 72% 66%);');
  });

  it('inverts the selection using the primary color', () => {
    const css = read_project_file('../src/styles/globals.css');

    expect(css).toMatch(
      /::selection \{[^}]*background-color: var\(--primary\);[^}]*color: var\(--canvas\);/,
    );
  });

  it('uses the primary color for the editor selection and caret', () => {
    const source = read_project_file('../src/components/editor/MarkdownEditor.tsx');

    expect(source).toMatch(
      /'\.cm-selectionBackground': \{\s*backgroundColor: 'var\(--primary\) !important'/,
    );
    expect(source).toContain("color: 'var(--canvas)'");
    expect(source).toContain("borderLeftColor: 'var(--primary)'");
  });

  it('keeps the active line translucent so it cannot hide the selection', () => {
    const source = read_project_file('../src/components/editor/MarkdownEditor.tsx');

    expect(source).toMatch(
      /'\.cm-activeLine': \{\s*backgroundColor: 'color-mix\(in srgb, var\(--ink\) 6%, transparent\)'/,
    );
    expect(source).not.toMatch(
      /'\.cm-activeLine': \{\s*backgroundColor: 'var\(--surface-muted\)'/,
    );
  });

  it('highlights asset references and task markers in the primary color', () => {
    const source = read_project_file('../src/components/editor/MarkdownEditor.tsx');

    expect(source).toContain('syntaxHighlighting(MARKDOWN_HIGHLIGHT_STYLE)');
    expect(source).toMatch(
      /tags\.url,\s*color: 'var\(--primary\)'/,
    );
    expect(source).toMatch(
      /tags\.atom,\s*color: 'var\(--primary\)'/,
    );
  });

  it('boots the stored or system theme before the app renders', () => {
    const html = read_project_file('../index.html');

    expect(html).toContain("localStorage.getItem('markdown-theme')");
    expect(html).toContain('prefers-color-scheme: dark');
    expect(html).toContain('root.dataset.theme = theme');
  });
});
