import { describe, expect, it } from 'vitest';
import {
  add_image_pages,
  calculate_page_layout,
  calculate_page_offsets,
  MAX_PDF_FILENAME_LENGTH,
  to_pdf_filename,
  wait_for_images,
} from '../src/services/pdf-export.service';
import type { ExportImage } from '../src/services/pdf-export.service';

const A4_WIDTH = 595;
const A4_HEIGHT = 842;
const MARGIN = 36;
const TINY_PNG =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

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

  it('lays a short document on a single page with margins', () => {
    const layout = calculate_page_layout(1046, 1540, A4_WIDTH, A4_HEIGHT, MARGIN);

    expect(layout.imageWidth).toBe(A4_WIDTH - MARGIN * 2);
    expect(layout.imageHeight).toBe(A4_HEIGHT - MARGIN * 2);
    expect(layout.margin).toBe(MARGIN);
    expect(layout.offsets).toEqual([0]);
    expect(layout.pageCount).toBe(1);
  });

  it('paginates a long document across multiple pages', () => {
    const layout = calculate_page_layout(1046, 4620, A4_WIDTH, A4_HEIGHT, MARGIN);

    expect(layout.imageHeight).toBe((A4_HEIGHT - MARGIN * 2) * 3);
    expect(layout.offsets).toEqual([0, 770, 1540]);
    expect(layout.pageCount).toBe(3);
  });

  it('scales the document to the printable width', () => {
    const layout = calculate_page_layout(800, 400, A4_WIDTH, A4_HEIGHT, MARGIN);

    expect(layout.imageWidth).toBe(523);
    expect(layout.imageHeight).toBeCloseTo(261.5);
    expect(layout.pageCount).toBe(1);
  });

  it('rejects invalid layout inputs', () => {
    expect(() => calculate_page_layout(0, 100, A4_WIDTH, A4_HEIGHT)).toThrow(RangeError);
    expect(() => calculate_page_layout(100, 0, A4_WIDTH, A4_HEIGHT)).toThrow(RangeError);
    expect(() => calculate_page_layout(100, 100, 0, A4_HEIGHT)).toThrow(RangeError);
    expect(() => calculate_page_layout(100, 100, A4_WIDTH, 0)).toThrow(RangeError);
    expect(() => calculate_page_layout(100, 100, A4_WIDTH, A4_HEIGHT, -1)).toThrow(
      RangeError,
    );
    expect(() => calculate_page_layout(100, 100, A4_WIDTH, A4_HEIGHT, 500)).toThrow(
      RangeError,
    );
  });

  it('builds a safe file name from the title', () => {
    expect(to_pdf_filename('  My Article!  ')).toBe('my-article.pdf');
    expect(to_pdf_filename('')).toBe('article.pdf');
    expect(to_pdf_filename('!!!')).toBe('article.pdf');
  });

  it('normalizes accents and unicode punctuation in file names', () => {
    expect(to_pdf_filename('Café déjà vu')).toBe('cafe-deja-vu.pdf');
    expect(to_pdf_filename('Résumé — 2026')).toBe('resume-2026.pdf');
  });

  it('truncates very long file names without a trailing dash', () => {
    const filename = to_pdf_filename('a'.repeat(200));

    expect(filename.endsWith('.pdf')).toBe(true);
    expect(filename).not.toContain('--');
    expect(filename.length).toBeLessThanOrEqual(MAX_PDF_FILENAME_LENGTH + '.pdf'.length);
  });

  it('writes each paginated slice to its own PDF page', () => {
    const images: Array<{
      image: string;
      format: string;
      x: number;
      y: number;
      width: number;
      height: number;
    }> = [];
    let added_pages = 0;

    const pdf = {
      addPage: () => {
        added_pages += 1;
      },
      addImage: (
        image: string,
        format: string,
        x: number,
        y: number,
        width: number,
        height: number,
      ) => {
        images.push({ image, format, x, y, width, height });
      },
    };
    const layout = calculate_page_layout(1046, 4620, A4_WIDTH, A4_HEIGHT, MARGIN);

    const page_count = add_image_pages(pdf, TINY_PNG, layout);

    expect(page_count).toBe(3);
    expect(added_pages).toBe(2);
    expect(images).toHaveLength(3);
    expect(images.map((entry) => entry.y)).toEqual([36, 36 - 770, 36 - 1540]);
    expect(images.every((entry) => entry.format === 'PNG')).toBe(true);
    expect(images.every((entry) => entry.x === MARGIN)).toBe(true);
    expect(images.every((entry) => entry.width === 523)).toBe(true);
    expect(images.every((entry) => entry.image === TINY_PNG)).toBe(true);
  });

  it('produces a valid PDF document with the expected page count', async () => {
    const { jsPDF } = await import('jspdf');
    const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
    const layout = calculate_page_layout(
      1046,
      4620,
      pdf.internal.pageSize.getWidth(),
      pdf.internal.pageSize.getHeight(),
    );

    add_image_pages(pdf, TINY_PNG, layout);

    expect(pdf.getNumberOfPages()).toBe(layout.pageCount);

    const bytes = new Uint8Array(pdf.output('arraybuffer'));

    expect(new TextDecoder().decode(bytes.subarray(0, 5))).toBe('%PDF-');
    expect(bytes.byteLength).toBeGreaterThan(1000);
  });

  it('waits for images to decode before exporting', async () => {
    let release: (() => void) | undefined;
    let finished = false;

    const image: ExportImage = {
      complete: false,
      naturalWidth: 0,
      decode: () =>
        new Promise<void>((resolve) => {
          release = resolve;
        }),
    };

    const waiting = wait_for_images([image]).then(() => {
      finished = true;
    });

    await Promise.resolve();
    expect(finished).toBe(false);

    release?.();
    await waiting;

    expect(finished).toBe(true);
  });

  it('ignores broken images so an export is not blocked', async () => {
    const broken: ExportImage = {
      complete: true,
      naturalWidth: 0,
      decode: () => Promise.reject(new Error('broken image')),
    };

    await expect(wait_for_images([broken])).resolves.toBeUndefined();
  });

  it('stops waiting after the timeout', async () => {
    const never: ExportImage = {
      complete: false,
      naturalWidth: 0,
      decode: () => new Promise<void>(() => undefined),
    };

    await expect(wait_for_images([never], 5)).resolves.toBeUndefined();
  });
});
