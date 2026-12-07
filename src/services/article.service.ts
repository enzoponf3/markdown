import type { Article } from '../types/article';
import type { Language } from './i18n.service';

export interface ArticleSummary {
  id: string;
  number: number;
  title: string;
  word_count: number;
  updated_at: Date;
}

export function count_words(content: string): number {
  const trimmed = content.trim();

  return trimmed.length === 0 ? 0 : trimmed.split(/\s+/).length;
}

export function summarize_articles(
  articles: readonly Article[],
): ArticleSummary[] {
  return [...articles]
    .sort(
      (left, right) => right.updatedAt.getTime() - left.updatedAt.getTime(),
    )
    .map((article, index) => ({
      id: article.id,
      number: index + 1,
      title: article.title,
      word_count: count_words(article.content),
      updated_at: article.updatedAt,
    }));
}

export function format_article_time(date: Date, language: Language): string {
  return date.toLocaleString(language, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}
