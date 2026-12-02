export const PDF_PAGE_FORMAT = 'a4';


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

export function to_pdf_filename(title: string): string {
  const slug = title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return `${slug || 'article'}.pdf`;
}

export async function export_element_to_pdf(
  element: HTMLElement,
  filename: string,
): Promise<void> {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import('html2canvas'),
    import('jspdf'),
  ]);

  const canvas = await html2canvas(element, {
    scale: 2,
    backgroundColor: '#ffffff',
    useCORS: true,
  });

  const pdf = new jsPDF({ unit: 'pt', format: PDF_PAGE_FORMAT, orientation: 'portrait' });
  const page_width = pdf.internal.pageSize.getWidth();
  const page_height = pdf.internal.pageSize.getHeight();
  const image_width = page_width;
  const image_height = (canvas.height * image_width) / canvas.width;
  const image = canvas.toDataURL('image/png');

  calculate_page_offsets(image_height, page_height).forEach((offset, index) => {
    if (index > 0) {
      pdf.addPage();
    }

    pdf.addImage(image, 'PNG', 0, -offset, image_width, image_height);
  });

  pdf.save(filename);
}
