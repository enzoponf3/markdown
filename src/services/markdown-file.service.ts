export const MARKDOWN_FILE_EXTENSIONS = [
  '.md',
  '.markdown',
  '.mdown',
  '.mkd',
  '.mkdn',
] as const;

export const MARKDOWN_FILE_MIME_TYPES = [
  'text/markdown',
  'text/x-markdown',
] as const;

export type MarkdownFileErrorCode = 'unsupported-type' | 'empty' | 'read-failed';

export class MarkdownFileError extends Error {
  readonly code: MarkdownFileErrorCode;

  constructor(code: MarkdownFileErrorCode, message: string) {
    super(message);
    this.name = 'MarkdownFileError';
    this.code = code;
  }
}

export interface MarkdownFileContent {
  title: string;
  content: string;
}

function file_basename(file_name: string): string {
  return file_name.split(/[\\/]/).pop() ?? '';
}

export function markdown_file_extension(file_name: string): string {
  const base = file_basename(file_name).toLowerCase();
  const dot = base.lastIndexOf('.');

  return dot > 0 ? base.slice(dot) : '';
}

export function is_markdown_file(file: Pick<File, 'name' | 'type'>): boolean {
  const type = file.type.split(';')[0].trim().toLowerCase();

  return (
    (MARKDOWN_FILE_EXTENSIONS as readonly string[]).includes(
      markdown_file_extension(file.name),
    ) || (MARKDOWN_FILE_MIME_TYPES as readonly string[]).includes(type)
  );
}

export function title_from_markdown_filename(file_name: string): string {
  const base = file_basename(file_name).trim();
  const dot = base.lastIndexOf('.');

  return (dot > 0 ? base.slice(0, dot) : base).trim();
}

export async function read_markdown_file(file: File): Promise<MarkdownFileContent> {
  if (!is_markdown_file(file)) {
    throw new MarkdownFileError(
      'unsupported-type',
      'Only Markdown files can be imported.',
    );
  }

  let content: string;

  try {
    content = await file.text();
  } catch {
    throw new MarkdownFileError(
      'read-failed',
      'The Markdown file could not be read.',
    );
  }

  if (content.trim().length === 0) {
    throw new MarkdownFileError('empty', 'The Markdown file is empty.');
  }

  return { title: title_from_markdown_filename(file.name), content };
}
