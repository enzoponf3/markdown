import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { create_article, get_article, update_article } from '../src/db/articles';
import { database } from '../src/db/database';
import {
  create_autosave_scheduler,
  type AutosaveCallbacks,
} from '../src/services/autosave.service';

function create_harness(save: AutosaveCallbacks['save'], delay = 700) {
  const set_saving = vi.fn();
  const on_saved = vi.fn();
  const on_error = vi.fn();
  const scheduler = create_autosave_scheduler(delay, {
    save,
    set_saving,
    on_saved,
    on_error,
  });

  return { scheduler, set_saving, on_saved, on_error };
}

describe('autosave scheduler', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('saves only the latest draft after the delay', async () => {
    const saved_at = new Date('2026-12-02T12:00:00Z');
    const save = vi.fn().mockResolvedValue(saved_at);
    const { scheduler, set_saving, on_saved, on_error } = create_harness(save);

    scheduler.schedule({ title: 'First', content: 'One' });
    await vi.advanceTimersByTimeAsync(500);
    scheduler.schedule({ title: 'Second', content: 'Two' });

    expect(save).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(700);

    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith({ title: 'Second', content: 'Two' });
    expect(set_saving.mock.calls).toEqual([[true], [false]]);
    expect(on_saved).toHaveBeenCalledWith(saved_at);
    expect(on_error).not.toHaveBeenCalled();
  });

  it('does not save a cancelled draft', async () => {
    const save = vi.fn().mockResolvedValue(new Date());
    const { scheduler } = create_harness(save);

    scheduler.schedule({ title: 'Draft', content: 'Body' });
    scheduler.cancel();

    await vi.advanceTimersByTimeAsync(700);

    expect(save).not.toHaveBeenCalled();
  });

  it('flushes the pending draft immediately', async () => {
    const saved_at = new Date('2026-12-02T12:30:00Z');
    const save = vi.fn().mockResolvedValue(saved_at);
    const { scheduler, on_saved } = create_harness(save);

    scheduler.schedule({ title: 'Draft', content: 'Body' });
    scheduler.flush();

    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith({ title: 'Draft', content: 'Body' });

    await vi.advanceTimersByTimeAsync(700);

    expect(save).toHaveBeenCalledTimes(1);
    expect(on_saved).toHaveBeenCalledWith(saved_at);
  });

  it('reports save failures and clears the saving flag', async () => {
    const save = vi.fn().mockRejectedValue(new Error('Disk full'));
    const { scheduler, set_saving, on_saved, on_error } = create_harness(save);

    scheduler.schedule({ title: 'Draft', content: 'Body' });
    await vi.advanceTimersByTimeAsync(700);

    expect(on_error).toHaveBeenCalledWith('Disk full');
    expect(on_saved).not.toHaveBeenCalled();
    expect(set_saving.mock.calls).toEqual([[true], [false]]);
  });

  it('falls back to a generic message for non-error failures', async () => {
    const save = vi.fn().mockRejectedValue('offline');
    const { scheduler, on_error } = create_harness(save);

    scheduler.schedule({ title: 'Draft', content: 'Body' });
    await vi.advanceTimersByTimeAsync(700);

    expect(on_error).toHaveBeenCalledWith('The article could not be saved.');
  });

  it('retries the failed draft after an error', async () => {
    const saved_at = new Date('2026-12-02T13:00:00Z');
    const save = vi
      .fn()
      .mockRejectedValueOnce(new Error('Storage is full'))
      .mockResolvedValue(saved_at);
    const { scheduler, on_saved, on_error } = create_harness(save);

    scheduler.schedule({ title: 'Draft', content: 'Body' });
    await vi.advanceTimersByTimeAsync(700);

    expect(on_error).toHaveBeenCalledWith('Storage is full');

    scheduler.retry();
    await vi.advanceTimersByTimeAsync(0);

    expect(save).toHaveBeenCalledTimes(2);
    expect(save).toHaveBeenLastCalledWith({ title: 'Draft', content: 'Body' });
    expect(on_saved).toHaveBeenCalledWith(saved_at);
  });

  it('retries the latest pending draft instead of the failed one', async () => {
    const save = vi
      .fn()
      .mockRejectedValueOnce(new Error('Offline'))
      .mockResolvedValue(new Date('2026-12-02T13:30:00Z'));
    const { scheduler } = create_harness(save);

    scheduler.schedule({ title: 'Draft', content: 'Old' });
    await vi.advanceTimersByTimeAsync(700);

    scheduler.schedule({ title: 'Latest', content: 'New' });
    scheduler.retry();
    await vi.advanceTimersByTimeAsync(0);

    expect(save).toHaveBeenCalledTimes(2);
    expect(save).toHaveBeenLastCalledWith({ title: 'Latest', content: 'New' });
  });

  it('does not save when a retry has nothing to recover', async () => {
    const save = vi.fn();
    const { scheduler } = create_harness(save);

    scheduler.retry();
    await vi.advanceTimersByTimeAsync(0);

    expect(save).not.toHaveBeenCalled();
  });
});

describe('autosave persistence', () => {
  beforeEach(async () => {
    await database.articles.clear();
  });

  it('persists the latest title and content', async () => {
    const article = await create_article({ title: 'Draft', content: 'Old' });
    const on_saved = vi.fn();
    const on_error = vi.fn();
    const scheduler = create_autosave_scheduler(5, {
      save: (draft) =>
        update_article(article.id, draft).then((updated) => updated.updatedAt),
      set_saving: vi.fn(),
      on_saved,
      on_error,
    });

    scheduler.schedule({ title: 'Final', content: '# Final' });
    await new Promise((resolve) => setTimeout(resolve, 30));

    const stored = await get_article(article.id);

    expect(stored.title).toBe('Final');
    expect(stored.content).toBe('# Final');
    expect(on_saved).toHaveBeenCalledTimes(1);
    expect(on_error).not.toHaveBeenCalled();
  });
});
