import { beforeEach, describe, expect, it } from 'vitest';
import {
  ArticleNotFoundError,
  create_article,
  delete_article,
  get_article,
  list_articles,
  update_article,
} from '../src/db/articles';
import { database } from '../src/db/database';

beforeEach(async () => {
  await database.articles.clear();
});

describe('articles', () => {
  it('creates an article with defaults', async () => {
    const article = await create_article();

    expect(article.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(article.title).toBe('Untitled article');
    expect(article.content).toBe('');
    expect(article.createdAt).toBeInstanceOf(Date);
    expect(article.updatedAt.getTime()).toBe(article.createdAt.getTime());
  });

  it('lists articles newest first', async () => {
    const first = await create_article({ title: 'First', content: 'A' });
    await new Promise((resolve) => setTimeout(resolve, 5));
    const second = await create_article({ title: 'Second', content: 'B' });

    const articles = await list_articles();

    expect(articles.map((article) => article.id)).toEqual([second.id, first.id]);
  });

  it('updates the title and content while preserving the id', async () => {
    const article = await create_article({ title: 'Draft', content: 'Old' });
    await new Promise((resolve) => setTimeout(resolve, 5));

    const updated = await update_article(article.id, {
      title: 'Final',
      content: 'New',
    });

    expect(updated.id).toBe(article.id);
    expect(updated.title).toBe('Final');
    expect(updated.content).toBe('New');
    expect(updated.updatedAt.getTime()).toBeGreaterThan(article.updatedAt.getTime());
  });

  it('deletes an article and reports a missing article', async () => {
    const article = await create_article();

    await delete_article(article.id);

    await expect(get_article(article.id)).rejects.toBeInstanceOf(ArticleNotFoundError);
    await expect(delete_article(article.id)).rejects.toBeInstanceOf(ArticleNotFoundError);
  });
});
