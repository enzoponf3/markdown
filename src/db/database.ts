import Dexie, { type Table } from 'dexie';
import type { Article } from '../types/article';
import type { Asset } from '../types/asset';

export class MarkdownDatabase extends Dexie {
  articles!: Table<Article, string>;
  assets!: Table<Asset, string>;

  constructor() {
    super('markdown-workspace');
    this.version(1).stores({
      articles: 'id, title, updatedAt',
      assets: 'id, name, createdAt',
    });
  }
}

export const database = new MarkdownDatabase();
