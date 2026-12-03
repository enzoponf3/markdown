import { describe, expect, it, vi } from 'vitest';
import {
  ClipboardError,
  write_clipboard_text,
} from '../src/services/clipboard.service';

describe('clipboard service', () => {
  it('copies text with the async clipboard when available', async () => {
    const write_text = vi.fn().mockResolvedValue(undefined);
    const fallback_copy = vi.fn();

    await write_clipboard_text('share link', { write_text, fallback_copy });

    expect(write_text).toHaveBeenCalledWith('share link');
    expect(fallback_copy).not.toHaveBeenCalled();
  });

  it('falls back when the async clipboard rejects', async () => {
    const write_text = vi.fn().mockRejectedValue(new Error('Not allowed'));
    const fallback_copy = vi.fn().mockReturnValue(true);

    await write_clipboard_text('asset:reference', { write_text, fallback_copy });

    expect(fallback_copy).toHaveBeenCalledWith('asset:reference');
  });

  it('falls back when the async clipboard is unavailable', async () => {
    const fallback_copy = vi.fn().mockReturnValue(true);

    await write_clipboard_text('text', { fallback_copy });

    expect(fallback_copy).toHaveBeenCalledWith('text');
  });

  it('throws an actionable error when every strategy fails', async () => {
    const write_text = vi.fn().mockRejectedValue(new Error('Not allowed'));
    const fallback_copy = vi.fn().mockReturnValue(false);

    await expect(
      write_clipboard_text('text', { write_text, fallback_copy }),
    ).rejects.toBeInstanceOf(ClipboardError);
    await expect(
      write_clipboard_text('text', { write_text, fallback_copy }),
    ).rejects.toThrow('Check clipboard permissions and try again.');
  });
});
