import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ArticlesButton } from '../src/components/workspace/ArticlesButton';
import { ArticlesDialog } from '../src/components/workspace/ArticlesDialog';
import { format_article_time } from '../src/services/article.service';
import type { Article } from '../src/types/article';

const noop = () => {};

function make_article(overrides: Partial<Article> = {}): Article {
  return {
    id: 'article-id',
    title: 'Article',
    content: '',
    createdAt: new Date('2026-12-01T10:00:00.000Z'),
    updatedAt: new Date('2026-12-01T10:00:00.000Z'),
    ...overrides,
  };
}

const older = make_article({
  id: 'older',
  title: 'Older article',
  content: 'one two three',
  updatedAt: new Date('2026-12-01T10:00:00.000Z'),
});

const newer = make_article({
  id: 'newer',
  title: 'Newer article',
  content: 'one two',
  updatedAt: new Date('2026-12-07T15:04:00.000Z'),
});

function render_dialog(
  articles: readonly Article[],
  options: {
    current_article_id?: string | null;
    is_loading?: boolean;
    error?: string | null;
  } = {},
) {
  return renderToStaticMarkup(
    createElement(ArticlesDialog, {
      articles,
      current_article_id: options.current_article_id ?? null,
      is_loading: options.is_loading ?? false,
      error: options.error ?? null,
      on_open: noop,
      on_delete: noop,
      on_close: noop,
    }),
  );
}

describe('articles dialog', () => {
  it('lists every article latest first with number, title, words and edit time', () => {
    const html = render_dialog([older, newer], { current_article_id: 'newer' });

    expect(html).toContain('<dialog');
    expect(html).toContain('aria-labelledby="articles-dialog-title"');
    expect(html).toContain('>Articles<');
    expect(html.indexOf('Newer article')).toBeLessThan(
      html.indexOf('Older article'),
    );
    expect(html).toContain('>1<');
    expect(html).toContain('>2<');
    expect(html).toContain('2 words');
    expect(html).toContain('3 words');
    expect(html).toContain(
      format_article_time(newer.updatedAt, 'en'),
    );
    expect(html).toContain(
      format_article_time(older.updatedAt, 'en'),
    );
    expect(html).toContain('Edited ');
    expect(html).toContain('aria-current="true"');
    expect(html).toContain('>Editing<');
    expect(html).toContain('<svg');
    expect(html).not.toContain('>×<');
  });

  it('falls back to the untitled label for nameless articles', () => {
    const nameless = make_article({ id: 'nameless', title: '   ' });

    const html = render_dialog([nameless]);

    expect(html).toContain('Untitled article');
  });

  it('shows a loading state without rows', () => {
    const html = render_dialog([newer], { is_loading: true });

    expect(html).toContain('Loading articles...');
    expect(html).not.toContain('Newer article');
  });

  it('shows an inline error with actionable feedback', () => {
    const html = render_dialog([], {
      error: 'The articles could not be loaded. Try again.',
    });

    expect(html).toContain('role="alert"');
    expect(html).toContain('Try again');
  });

  it('shows the empty state when nothing is stored', () => {
    const html = render_dialog([]);

    expect(html).toContain('No articles have been saved yet.');
  });

  it('renders a labelled delete button for each article item', () => {
    const html = render_dialog([older, newer], { current_article_id: 'newer' });

    expect(html).toContain('aria-label="Delete Newer article"');
    expect(html).toContain('aria-label="Delete Older article"');
    expect(html.match(/>Delete</g) ?? []).toHaveLength(2);
  });
});

describe('articles button', () => {
  it('renders a labelled header trigger that opens the dialog', () => {
    const html = renderToStaticMarkup(createElement(ArticlesButton));

    expect(html).toContain('aria-label="Manage articles"');
    expect(html).toContain('aria-haspopup="dialog"');
    expect(html).toContain('button-ghost');
    expect(html).toContain('<svg');
    expect(html).toContain('>Articles<');
    expect(html).not.toContain('fixed');
    expect(html).not.toContain('bottom-24');
    expect(html).not.toContain('rounded-full');
    expect(html).not.toContain('<dialog');
  });
});
