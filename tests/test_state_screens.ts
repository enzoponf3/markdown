import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ErrorScreen, LoadingScreen } from '../src/app/App';
import { translate } from '../src/services/i18n.service';

const app_source = readFileSync(
  new URL('../src/app/App.tsx', import.meta.url),
  'utf8',
);

describe('state screens', () => {
  it('renders a loading skeleton matching the shell geometry with aria-busy', () => {
    const html = renderToStaticMarkup(createElement(LoadingScreen));

    expect(html).toContain('aria-busy="true"');
    expect(html).toContain('aria-label="Loading workspace"');
    expect(html).toContain('lg:grid-cols-[3.5rem_minmax(0,1.15fr)_minmax(0,1fr)]');
    expect(html).toContain('max-w-[68ch]');
    expect(html).toContain('<footer');
  });

  it('renders an accessible error screen with one reload action and no raw stack', () => {
    const html = renderToStaticMarkup(createElement(ErrorScreen));

    expect(html).toContain('role="alert"');
    expect(html).toContain('The workspace could not be loaded');
    expect(html.match(/<button\b/g) ?? []).toHaveLength(1);
    expect(html).toContain('Reload workspace');
    expect(app_source).not.toContain('cause.message');
  });

  it('provides localized empty-state copy for editor, assets and articles', () => {
    expect(translate('en', 'editor.emptyPlaceholder')).toBe('Start writing in Markdown...');
    expect(translate('es', 'editor.emptyPlaceholder')).toBe('Empieza a escribir en Markdown...');
    expect(translate('en', 'assets.emptyTitle')).toBe('No images yet');
    expect(translate('en', 'articles.empty')).toBe('No articles have been saved yet.');
  });
});
