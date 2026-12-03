export class ClipboardError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'ClipboardError';
  }
}

export interface ClipboardEnvironment {
  write_text?: (text: string) => Promise<void>;
  fallback_copy?: (text: string) => boolean;
}

function copy_with_textarea(text: string): boolean {
  if (typeof document === 'undefined' || !document.body) {
    return false;
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.append(textarea);
  textarea.select();

  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    textarea.remove();
  }
}

function get_browser_environment(): ClipboardEnvironment {
  return {
    write_text:
      typeof navigator !== 'undefined'
        ? navigator.clipboard?.writeText.bind(navigator.clipboard)
        : undefined,
    fallback_copy: copy_with_textarea,
  };
}

export async function write_clipboard_text(
  text: string,
  environment: ClipboardEnvironment = get_browser_environment(),
): Promise<void> {
  if (environment.write_text) {
    try {
      await environment.write_text(text);
      return;
    } catch {
      // Insecure contexts and older browsers reject the async clipboard API.
    }
  }

  if (environment.fallback_copy?.(text)) {
    return;
  }

  throw new ClipboardError(
    'The text could not be copied. Check clipboard permissions and try again.',
  );
}
