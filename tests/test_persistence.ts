import { beforeEach, describe, expect, it } from 'vitest';
import { create_article, get_article, list_articles, update_article } from '../src/db/articles';
import { list_assets, save_asset } from '../src/db/assets';
import { database } from '../src/db/database';
import { create_autosave_scheduler } from '../src/services/autosave.service';

function create_image_file(name = 'cover.png'): File {
  return new File([new Uint8Array([1, 2, 3, 4])], name, { type: 'image/png' });
}

async function reload_database(): Promise<void> {
  database.close();
  await database.open();
}

beforeEach(async () => {
  await database.articles.clear();
  await database.assets.clear();
});

describe('local persistence', () => {
  it('keeps articles across a database reload', async () => {
    const article = await create_article({
      title: 'Persisted article',
      content: '# Persisted',
    });

    await reload_database();

    const articles = await list_articles();

    expect(articles.map((stored) => stored.id)).toEqual([article.id]);
    expect(articles[0].title).toBe('Persisted article');
    expect(articles[0].content).toBe('# Persisted');
  });

  it('restores the most recently updated article after a reload', async () => {
    const older = await create_article({ title: 'Older', content: 'Old' });
    await new Promise((resolve) => setTimeout(resolve, 5));
    const newer = await create_article({ title: 'Newer', content: 'New' });

    await reload_database();

    const [latest] = await list_articles();

    expect(latest.id).toBe(newer.id);
    expect(latest.id).not.toBe(older.id);
  });

  it('keeps assets and their blobs across a database reload', async () => {
    const asset = await save_asset(create_image_file());

    await reload_database();

    const assets = await list_assets();

    expect(assets.map((stored) => stored.id)).toEqual([asset.id]);
    expect(assets[0].name).toBe('cover.png');
    expect(assets[0].blob).toBeInstanceOf(Blob);

    const bytes = new Uint8Array(await assets[0].blob.arrayBuffer());
    expect([...bytes]).toEqual([1, 2, 3, 4]);
  });

  it('recovers the latest draft after a failed save is retried', async () => {
    const article = await create_article({ title: 'Original', content: 'Old' });
    const errors: string[] = [];
    let attempts = 0;
    const scheduler = create_autosave_scheduler(5, {
      save: (draft) => {
        attempts += 1;

        if (attempts === 1) {
          return Promise.reject(new Error('Transient storage failure'));
        }

        return update_article(article.id, draft).then((updated) => updated.updatedAt);
      },
      set_saving: () => undefined,
      on_saved: () => undefined,
      on_error: (message) => errors.push(message),
    });

    scheduler.schedule({ title: 'Recovered', content: '# Recovered' });
    await new Promise((resolve) => setTimeout(resolve, 30));

    expect(errors).toEqual(['Transient storage failure']);
    expect((await get_article(article.id)).title).toBe('Original');

    scheduler.retry();
    await new Promise((resolve) => setTimeout(resolve, 30));

    const recovered = await get_article(article.id);
    expect(recovered.title).toBe('Recovered');
    expect(recovered.content).toBe('# Recovered');
  });
});
