import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it } from 'vitest';
import { MarkdownImportDialog } from '../src/components/workspace/MarkdownImportDialog';
import { create_article, get_article, list_articles } from '../src/db/articles';
import { list_assets } from '../src/db/assets';
import { database } from '../src/db/database';
import {
  is_markdown_file,
  MarkdownFileError,
  read_markdown_file,
  title_from_markdown_filename,
} from '../src/services/markdown-file.service';

const noop = () => {};

beforeEach(async () => {
  await database.articles.clear();
  await database.assets.clear();
});

describe('markdown file validation', () => {
  it('accepts Markdown extensions and Markdown MIME types', () => {
    expect(is_markdown_file({ name: 'notes.md', type: '' })).toBe(true);
    expect(is_markdown_file({ name: 'NOTES.MARKDOWN', type: '' })).toBe(true);
    expect(
      is_markdown_file({ name: 'notes.mdown', type: 'application/octet-stream' }),
    ).toBe(true);
    expect(is_markdown_file({ name: 'notes', type: 'text/markdown' })).toBe(true);
    expect(
      is_markdown_file({ name: 'notes', type: 'text/x-markdown; charset=utf-8' }),
    ).toBe(true);
  });

  it('rejects images and plain text files', () => {
    expect(is_markdown_file({ name: 'photo.png', type: 'image/png' })).toBe(
      false,
    );
    expect(is_markdown_file({ name: 'notes.txt', type: 'text/plain' })).toBe(
      false,
    );
    expect(is_markdown_file({ name: 'notes', type: '' })).toBe(false);
  });
});

describe('markdown file titles', () => {
  it('derives the title from the filename without its extension', () => {
    expect(title_from_markdown_filename('notes.md')).toBe('notes');
    expect(title_from_markdown_filename('My Notes.markdown')).toBe('My Notes');
    expect(title_from_markdown_filename('notas-final.MD')).toBe('notas-final');
    expect(title_from_markdown_filename('sin-extension')).toBe('sin-extension');
  });

  it('ignores directory segments', () => {
    expect(title_from_markdown_filename('C:\\docs\\My Article.md')).toBe(
      'My Article',
    );
    expect(title_from_markdown_filename('/home/user/notas.md')).toBe('notas');
  });
});

describe('read_markdown_file', () => {
  it('reads the full Markdown text and keeps Unicode characters', async () => {
    const content = '# Título\r\n\r\n- uno\r\n- dos\r\n';
    const file = new File([content], 'mi-nota.md', { type: 'text/markdown' });

    await expect(read_markdown_file(file)).resolves.toEqual({
      title: 'mi-nota',
      content,
    });
  });

  it('rejects unsupported files with a named error', async () => {
    const file = new File(['binary'], 'photo.png', { type: 'image/png' });

    const error = await read_markdown_file(file).catch((cause: unknown) => cause);

    expect(error).toBeInstanceOf(MarkdownFileError);
    expect(error).toMatchObject({ code: 'unsupported-type' });
  });

  it('rejects empty Markdown files', async () => {
    const file = new File(['   \n\n'], 'empty.md', { type: 'text/markdown' });

    await expect(read_markdown_file(file)).rejects.toMatchObject({
      name: 'MarkdownFileError',
      code: 'empty',
    });
  });

  it('wraps unreadable files in a named error', async () => {
    const file = {
      name: 'broken.md',
      type: 'text/markdown',
      text: () => Promise.reject(new Error('unreadable')),
    } as unknown as File;

    await expect(read_markdown_file(file)).rejects.toMatchObject({
      name: 'MarkdownFileError',
      code: 'read-failed',
    });
  });
});

describe('markdown file import flow', () => {
  it('creates a new article and leaves the current article and assets untouched', async () => {
    const current = await create_article({
      title: 'Current article',
      content: '# Current',
    });
    const file = new File(['# Imported\n\nBody'], 'imported.md', {
      type: 'text/markdown',
    });

    const parsed = await read_markdown_file(file);
    const imported = await create_article({
      title: parsed.title || 'Untitled article',
      content: parsed.content,
    });

    const articles = await list_articles();
    expect(articles.map((article) => article.id)).toEqual(
      expect.arrayContaining([current.id, imported.id]),
    );
    expect(articles).toHaveLength(2);
    expect(imported.title).toBe('imported');
    expect(imported.content).toBe('# Imported\n\nBody');

    const untouched = await get_article(current.id);
    expect(untouched.title).toBe('Current article');
    expect(untouched.content).toBe('# Current');
    expect(await list_assets()).toEqual([]);
  });
});

describe('markdown import dialog', () => {
  const file = {
    file_name: 'notas.md',
    title: 'notas',
    content: '# Notas',
  };

  it('asks for confirmation and names the file and new article', () => {
    const html = renderToStaticMarkup(
      createElement(MarkdownImportDialog, {
        file,
        is_importing: false,
        on_cancel: noop,
        on_confirm: noop,
      }),
    );

    expect(html).toContain('<dialog');
    expect(html).toContain('aria-labelledby="markdown-import-title"');
    expect(html).toContain('Import Markdown file');
    expect(html).toContain('notas.md');
    expect(html).toContain('Your current article will not be changed.');
    expect(html).toContain('The file is not added to Images.');
    expect(html).toContain('>notas<');
    expect(html).toContain('Create article');
    expect(html).toContain('Cancel');
  });

  it('disables the actions while the import is running', () => {
    const html = renderToStaticMarkup(
      createElement(MarkdownImportDialog, {
        file,
        is_importing: true,
        on_cancel: noop,
        on_confirm: noop,
      }),
    );

    expect(html).toContain('Importing...');
    expect(html.match(/disabled=""/g)).toHaveLength(2);
  });
});
