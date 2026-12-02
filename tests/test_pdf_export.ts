import { describe, expect, it } from 'vitest';
import {
  calculate_page_offsets,
  to_pdf_filename,
} from '../src/services/pdf-export.service';

describe('pdf export service', () => {
  it('splits a tall image into page offsets', () => {
    expect(calculate_page_offsets(1000, 400)).toEqual([0, 400, 800]);
    expect(calculate_page_offsets(400, 400)).toEqual([0]);
    expect(calculate_page_offsets(401, 400)).toEqual([0, 400]);
  });

  it('rejects invalid heights', () => {
    expect(() => calculate_page_offsets(0, 400)).toThrow(RangeError);
    expect(() => calculate_page_offsets(400, 0)).toThrow(RangeError);
  });

  it('builds a safe file name from the title', () => {
    expect(to_pdf_filename('  My Article!  ')).toBe('my-article.pdf');
    expect(to_pdf_filename('')).toBe('article.pdf');
  });
});
