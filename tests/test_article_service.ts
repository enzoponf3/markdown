import { describe, expect, it } from 'vitest';
import {
  count_words,
  format_article_time,
  summarize_articles,
} from '../src/services/article.service';
import type { Article } from '../src/types/article';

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

describe('count_words', () => {
  it('returns zero for empty or whitespace-only content', () => {
    expect(count_words('')).toBe(0);
    expect(count_words('   \n\t  ')).toBe(0);
  });

  it('counts words separated by spaces, tabs and new lines', () => {
    expect(count_words('one')).toBe(1);
    expect(count_words('one two three')).toBe(3);
    expect(count_words('one\ttwo\n\nthree   four ')).toBe(4);
  });

  it('keeps Unicode words together', () => {
    expect(count_words('Título: acción y emoción')).toBe(4);
  });
});

describe('summarize_articles', () => {
  it('sorts latest first, numbers every row and counts its words', () => {
    const older = make_article({
      id: 'older',
      title: 'Older article',
      content: 'one two',
      updatedAt: new Date('2026-12-01T10:00:00.000Z'),
    });
    const newer = make_article({
      id: 'newer',
      title: 'Newer article',
      content: '',
      updatedAt: new Date('2026-12-07T15:04:00.000Z'),
    });
    const input = [older, newer];

    const summaries = summarize_articles(input);

    expect(summaries.map((summary) => summary.id)).toEqual(['newer', 'older']);
    expect(summaries.map((summary) => summary.number)).toEqual([1, 2]);
    expect(summaries[0].word_count).toBe(0);
    expect(summaries[1].word_count).toBe(2);
    expect(input.map((article) => article.id)).toEqual(['older', 'newer']);
  });
});

describe('format_article_time', () => {
  it('uses the active language locale for the last edit time', () => {
    const date = new Date('2026-12-07T15:04:00.000Z');
    const options = { dateStyle: 'medium', timeStyle: 'short' } as const;

    expect(format_article_time(date, 'en')).toBe(
      date.toLocaleString('en', options),
    );
    expect(format_article_time(date, 'es')).toBe(
      date.toLocaleString('es', options),
    );
  });
});
