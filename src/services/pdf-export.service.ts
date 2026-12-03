export const PDF_PAGE_FORMAT = 'a4';
export const PDF_PAGE_MARGIN = 36;
export const MAX_PDF_FILENAME_LENGTH = 80;
export const IMAGE_READY_TIMEOUT_MS = 5000;

export class PdfExportError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'PdfExportError';
  }
}

export interface ExportImage {
  complete: boolean;
  naturalWidth: number;
  decode?: () => Promise<void>;
}

export interface PdfPageLayout {
  imageWidth: number;
  imageHeight: number;
  margin: number;
  offsets: number[];
  pageCount: number;
}

export interface PdfExportResult {
  filename: string;
  pageCount: number;
}

export interface PdfImagePageWriter {
  addPage: () => void;
  addImage: (
    image: string,
    format: 'PNG',
    x: number,
    y: number,
    width: number,
    height: number,
  ) => void;
}

export function calculate_page_offsets(image_height: number, page_height: number): number[] {
  if (!Number.isFinite(image_height) || image_height <= 0) {
    throw new RangeError('Image height must be greater than zero.');
  }

  if (!Number.isFinite(page_height) || page_height <= 0) {
    throw new RangeError('Page height must be greater than zero.');
  }

  const offsets = [0];

  for (let offset = page_height; offset < image_height; offset += page_height) {
    offsets.push(offset);
  }

  return offsets;
}

export function calculate_page_layout(
  content_width: number,
  content_height: number,
  page_width: number,
  page_height: number,
  margin: number = PDF_PAGE_MARGIN,
): PdfPageLayout {
  if (!Number.isFinite(content_width) || content_width <= 0) {
    throw new RangeError('Content width must be greater than zero.');
  }

  if (!Number.isFinite(content_height) || content_height <= 0) {
    throw new RangeError('Content height must be greater than zero.');
  }

  if (!Number.isFinite(page_width) || page_width <= 0) {
    throw new RangeError('Page width must be greater than zero.');
  }

  if (!Number.isFinite(page_height) || page_height <= 0) {
    throw new RangeError('Page height must be greater than zero.');
  }

  if (!Number.isFinite(margin) || margin < 0) {
    throw new RangeError('Page margin must be zero or greater.');
  }

  const available_width = page_width - margin * 2;
  const available_height = page_height - margin * 2;

  if (available_width <= 0 || available_height <= 0) {
    throw new RangeError('Page margins leave no printable area.');
  }

  const image_width = available_width;
  const image_height = (content_height * image_width) / content_width;
  const offsets = calculate_page_offsets(image_height, available_height);

  return {
    imageWidth: image_width,
    imageHeight: image_height,
    margin,
    offsets,
    pageCount: offsets.length,
  };
}

export function to_pdf_filename(title: string): string {
  const slug = title
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, MAX_PDF_FILENAME_LENGTH)
    .replace(/-+$/g, '');

  return `${slug || 'article'}.pdf`;
}

export function add_image_pages(
  pdf: PdfImagePageWriter,
  image: string,
  layout: PdfPageLayout,
): number {
  layout.offsets.forEach((offset, index) => {
    if (index > 0) {
      pdf.addPage();
    }

    pdf.addImage(
      image,
      'PNG',
      layout.margin,
      layout.margin - offset,
      layout.imageWidth,
      layout.imageHeight,
    );
  });

  return layout.pageCount;
}

export async function wait_for_images(
  images: Iterable<ExportImage>,
  timeout_ms: number = IMAGE_READY_TIMEOUT_MS,
): Promise<void> {
  const image_list = [...images];

  if (image_list.length === 0) {
    return;
  }

  const readiness = image_list.map(async (image) => {
    if (!image.complete && !image.decode) {
      return;
    }

    try {
      await image.decode?.();
    } catch {
      // Broken images cannot be embedded; the canvas renderer skips them.
    }
  });

  let timeout_id: ReturnType<typeof setTimeout> | undefined;

  try {
    await Promise.race([
      Promise.all(readiness),
      new Promise<void>((resolve) => {
        timeout_id = setTimeout(resolve, timeout_ms);
      }),
    ]);
  } finally {
    if (timeout_id !== undefined) {
      clearTimeout(timeout_id);
    }
  }
}

async function wait_for_fonts(): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts) {
    return;
  }

  try {
    await document.fonts.ready;
  } catch {
    // Exporting with the already loaded fonts is better than failing outright.
  }
}

export async function export_element_to_pdf(
  element: HTMLElement,
  filename: string,
): Promise<PdfExportResult> {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import('html2canvas-pro'),
    import('jspdf'),
  ]);

  await Promise.all([wait_for_fonts(), wait_for_images(element.querySelectorAll('img'))]);

  const content_width = Math.max(element.scrollWidth, element.offsetWidth);
  const content_height = Math.max(element.scrollHeight, element.offsetHeight);

  if (content_width <= 0 || content_height <= 0) {
    throw new PdfExportError('The document is empty, so there is nothing to export.');
  }

  const canvas = await html2canvas(element, {
    scale: 2,
    backgroundColor: '#ffffff',
    useCORS: true,
    logging: false,
    width: content_width,
    height: content_height,
    windowWidth: content_width,
    windowHeight: content_height,
  });

  const pdf = new jsPDF({ unit: 'pt', format: PDF_PAGE_FORMAT, orientation: 'portrait' });
  const page_width = pdf.internal.pageSize.getWidth();
  const page_height = pdf.internal.pageSize.getHeight();
  const layout = calculate_page_layout(
    canvas.width,
    canvas.height,
    page_width,
    page_height,
  );
  const image = canvas.toDataURL('image/png');
  const page_count = add_image_pages(pdf, image, layout);

  pdf.save(filename);

  return { filename, pageCount: page_count };
}
