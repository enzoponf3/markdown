import type { Article, ArticleChanges } from '../types/article';
import { database } from './database';

export class ArticleNotFoundError extends Error {
  constructor(article_id: string) {
    super(`Article ${article_id} was not found.`);
    this.name = 'ArticleNotFoundError';
  }
}

export async function create_article(
  input: { title?: string; content?: string } = {},
): Promise<Article> {
  const now = new Date();
  const article: Article = {
    id: crypto.randomUUID(),
    title: input.title ?? 'Untitled article',
    content: input.content ?? '',
    createdAt: now,
    updatedAt: now,
  };

  await database.articles.add(article);
  return article;
}

export async function list_articles(): Promise<Article[]> {
  return database.articles.orderBy('updatedAt').reverse().toArray();
}

export async function get_article(article_id: string): Promise<Article> {
  const article = await database.articles.get(article_id);

  if (!article) {
    throw new ArticleNotFoundError(article_id);
  }

  return article;
}

export async function update_article(
  article_id: string,
  changes: ArticleChanges,
): Promise<Article> {
  const article = await get_article(article_id);
  const updated: Article = {
    ...article,
    ...changes,
    updatedAt: new Date(),
  };

  await database.articles.put(updated);
  return updated;
}

export async function delete_article(article_id: string): Promise<void> {
  const deleted = await database.articles.where('id').equals(article_id).delete();

  if (deleted === 0) {
    throw new ArticleNotFoundError(article_id);
  }
}
