import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Toolbar } from '../src/components/workspace/Toolbar';
import { LanguageSelector } from '../src/components/workspace/LanguageSelector';
import {
  EN_TRANSLATIONS,
  ES_TRANSLATIONS,
  get_language,
  is_language,
  LANGUAGE_STORAGE_KEY,
  language_from_locale,
  persist_language,
  read_stored_language,
  resolve_language,
  set_language,
  subscribe_language,
  translate,
  type LanguageStorage,
} from '../src/services/i18n.service';
import {
  filter_slash_commands,
  SLASH_COMMANDS,
  slash_command_label,
} from '../src/services/slash-command.service';

function create_storage(
  initial: Record<string, string> = {},
  options: { fail?: boolean } = {},
): LanguageStorage & { entries: Map<string, string> } {
  const entries = new Map(Object.entries(initial));

  return {
    entries,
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

const noop = () => {};

beforeEach(() => {
  set_language('en');
});

afterEach(() => {
  set_language('en');
});

describe('language resolution', () => {
  it('recognizes only the supported languages', () => {
    expect(is_language('en')).toBe(true);
    expect(is_language('es')).toBe(true);
    expect(is_language('fr')).toBe(false);
    expect(is_language(null)).toBe(false);
  });

  it('detects Spanish from system locales and falls back to English', () => {
    expect(language_from_locale('es')).toBe('es');
    expect(language_from_locale('es-ES')).toBe('es');
    expect(language_from_locale('ES-ar')).toBe('es');
    expect(language_from_locale('en-US')).toBe('en');
    expect(language_from_locale('fr-FR')).toBe('en');
    expect(language_from_locale(null)).toBe('en');
    expect(language_from_locale(undefined)).toBe('en');
  });

  it('prefers a stored language over the system locale', () => {
    expect(resolve_language('es', 'en-US')).toBe('es');
    expect(resolve_language('en', 'es-ES')).toBe('en');
    expect(resolve_language('invalid', 'es-ES')).toBe('es');
    expect(resolve_language(null, 'fr-FR')).toBe('en');
  });
});

describe('language persistence', () => {
  it('reads a stored language from storage', () => {
    const storage = create_storage({ [LANGUAGE_STORAGE_KEY]: 'es' });

    expect(read_stored_language(storage)).toBe('es');
  });

  it('ignores missing or invalid stored values', () => {
    expect(read_stored_language(create_storage())).toBeNull();
    expect(read_stored_language(create_storage({ [LANGUAGE_STORAGE_KEY]: 'fr' }))).toBeNull();
  });

  it('writes the language under the shared storage key', () => {
    const storage = create_storage();

    persist_language(storage, 'es');

    expect(storage.entries.get(LANGUAGE_STORAGE_KEY)).toBe('es');
  });

  it('stays usable when storage is unavailable', () => {
    const storage = create_storage({}, { fail: true });

    expect(read_stored_language(storage)).toBeNull();
    expect(() => persist_language(storage, 'es')).not.toThrow();
  });
});

describe('translations', () => {
  it('defines the same keys for every supported language', () => {
    expect(Object.keys(ES_TRANSLATIONS).sort()).toEqual(
      Object.keys(EN_TRANSLATIONS).sort(),
    );
  });

  it('has no empty translations', () => {
    for (const dictionary of [EN_TRANSLATIONS, ES_TRANSLATIONS]) {
      for (const [key, value] of Object.entries(dictionary)) {
        expect(value.trim(), key).not.toBe('');
      }
    }
  });

  it('interpolates values and keeps unknown placeholders', () => {
    expect(translate('en', 'toolbar.savedAt', { time: '10:30' })).toBe('Saved at 10:30');
    expect(translate('es', 'toolbar.savedAt', { time: '10:30' })).toBe(
      'Guardado a las 10:30',
    );
    expect(translate('en', 'preview.imageUnavailable', { name: 'photo.png' })).toBe(
      'Image unavailable: photo.png',
    );
  });

  it('labels the asset count in singular and plural', () => {
    expect(translate('en', 'assets.countOne', { count: 1 })).toBe('1 image');
    expect(translate('en', 'assets.countOther', { count: 0 })).toBe('0 images');
    expect(translate('en', 'assets.countOther', { count: 4 })).toBe('4 images');
    expect(translate('es', 'assets.countOne', { count: 1 })).toBe('1 imagen');
    expect(translate('es', 'assets.countOther', { count: 4 })).toBe('4 imágenes');
  });
});

describe('language store', () => {
  it('switches the active language and notifies subscribers', () => {
    const notifications: string[] = [];
    const unsubscribe = subscribe_language(() => notifications.push(get_language()));

    set_language('es');

    expect(get_language()).toBe('es');
    expect(notifications).toEqual(['es']);
    expect(translate(get_language(), 'toolbar.newArticle')).toBe('Nuevo artículo');

    unsubscribe();
    set_language('en');

    expect(notifications).toEqual(['es']);
  });
});

describe('language bootstrap', () => {
  it('applies the stored or system language before the app renders', () => {
    const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

    expect(html).toContain("localStorage.getItem('markdown-language')");
    expect(html).toContain('navigator.languages');
    expect(html).toContain('root.lang = language');
  });
});

describe('language selector', () => {
  it('renders a styled listbox with the active language selected', () => {
    const english = renderToStaticMarkup(createElement(LanguageSelector));

    expect(english).toContain('button-base button-ghost');
    expect(english).toContain('aria-haspopup="listbox"');
    expect(english).toContain('aria-expanded="false"');
    expect(english).toContain('role="listbox"');
    expect(english).toContain('>EN<');
    expect(english).toContain('English');
    expect(english).toContain('Español');
    expect(english).toContain('Language: English');
    expect(english).toMatch(/data-language="en"[^>]*aria-selected="true"/);
    expect(english).toMatch(/data-language="es"[^>]*aria-selected="false"/);

    set_language('es');

    const spanish = renderToStaticMarkup(createElement(LanguageSelector));

    expect(spanish).toMatch(/data-language="es"[^>]*aria-selected="true"/);
    expect(spanish).not.toMatch(/data-language="en"[^>]*aria-selected="true"/);
  });

  it('is mounted at the end of the toolbar', () => {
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

    expect(html.indexOf('data-language="es"')).toBeGreaterThan(
      html.indexOf('Export PDF'),
    );
  });
});

describe('spanish interface', () => {
  it('renders the toolbar in Spanish', () => {
    set_language('es');

    const html = renderToStaticMarkup(
      createElement(Toolbar, {
        title: 'Artículo',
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

    expect(html).toContain('Artículo sin título');
    expect(html).toContain('Nuevo artículo');
    expect(html).toContain('Compartir enlace');
    expect(html).toContain('Exportar PDF');
    expect(html).toContain('Idioma');
    expect(html).not.toContain('New article');
  });

  it('translates and filters the slash command catalog', () => {
    const heading = SLASH_COMMANDS.find((command) => command.id === 'heading-1');

    if (!heading) {
      throw new Error('Missing heading command.');
    }

    expect(slash_command_label(heading, 'es')).toBe('Encabezado 1');
    expect(
      filter_slash_commands('encabezado', SLASH_COMMANDS, 'es').map(
        (command) => command.id,
      ),
    ).toEqual(['heading-1', 'heading-2', 'heading-3']);
    expect(
      filter_slash_commands('imagen', SLASH_COMMANDS, 'es').map(
        (command) => command.id,
      ),
    ).toEqual(['image']);
  });

  it('ships localized first-run copy in English and Spanish without scaffold wording', () => {
    const en_title = translate('en', 'app.firstArticleTitle');
    const es_title = translate('es', 'app.firstArticleTitle');
    const en_body = translate('en', 'app.firstArticleContent');
    const es_body = translate('es', 'app.firstArticleContent');

    expect(en_title).toContain('Peaf');
    expect(es_title).toContain('Peaf');

    for (const copy of [en_body, es_body]) {
      expect(copy).toContain('Peaf');
      expect(copy).toContain('# ');
      expect(copy).toContain('## ');
      expect(copy).toContain('- ');
      expect(copy).toContain('> ');
      expect(copy).toContain('| ');
      expect(copy).toContain('```ts');
      expect(copy).not.toMatch(/scaffold|placeholder|sample note|Add your own article/i);
    }

    expect(en_body).toContain('this browser');
    expect(en_body).toContain('No account');
    expect(es_body).toContain('este navegador');
    expect(es_body).toContain('Sin cuenta');
  });
});
