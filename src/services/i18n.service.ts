export type Language = 'en' | 'es';

export type TranslationValues = Record<string, string | number>;

export type Translator = (key: TranslationKey, values?: TranslationValues) => string;

export const DEFAULT_LANGUAGE: Language = 'en';
export const LANGUAGE_STORAGE_KEY = 'markdown-language';
export const SUPPORTED_LANGUAGES: readonly Language[] = ['en', 'es'];

export const LANGUAGE_LABELS: Record<Language, string> = {
  en: 'EN',
  es: 'ES',
};

export const LANGUAGE_NAMES: Record<Language, string> = {
  en: 'English',
  es: 'Español',
};

export const EN_TRANSLATIONS = {
  'app.documentTitle': 'Peaf',
  'app.loadingWorkspace': 'Loading workspace',
  'app.sharedArticleTitle': 'Shared article',
  'app.firstArticleTitle': 'Welcome to Peaf',
  'app.firstArticleContent': `# Write in Markdown, keep it yours

Peaf keeps your articles, your images, and your preferences right here in this browser. No account, no server, no waiting.

## Local first by design

Everything you write and every image you drop into the assets rail is stored locally in IndexedDB, so a reload never loses your work.

> Your Markdown source stays clean, portable, and ready to share or export at any time.

## What you can do here

- Drop images into the assets rail and insert them with \`asset:\` links
- Type \`/\` at the start of a line to insert headings, lists, quotes, or images
- Share an entire article as a self-contained link in the URL
- Export the preview to a paginated PDF with embedded images

## Quick checklist

- [x] Saved automatically in this browser
- [x] Works offline with no account
- [ ] Write your next draft

## Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| Ctrl + S | Save now |
| Tab | Indent |
| Ctrl + Z | Undo |

\`\`\`ts
export function greet(name: string): string {
  return \`Hello, \${name}\`;
}
\`\`\`
`,

  'common.save': 'Save',
  'common.reset': 'Reset',

  'errors.workspaceLoad': 'The workspace could not be loaded.',
  'errors.workspaceCaption': 'Workspace error',
  'errors.workspaceTitle': 'The workspace could not be loaded',
  'errors.reloadWorkspace': 'Reload workspace',
  'errors.sharedLink': 'The shared link could not be read.',
  'errors.save': 'The article could not be saved.',
  'errors.clipboard':
    'The text could not be copied. Check clipboard permissions and try again.',
  'errors.assetUpload': 'The image could not be uploaded.',
  'errors.assetInvalidType': 'This file is not a supported image. Use PNG, JPG, WebP, or SVG.',
  'errors.assetTooLarge': 'This image is larger than 20 MB.',
  'errors.assetDelete': 'The image could not be deleted.',
  'errors.copyReference': 'The reference could not be copied. Try again.',
  'errors.triggerSave': 'The trigger could not be saved.',

  'toolbar.articleTitle': 'Article title',
  'toolbar.untitledArticle': 'Untitled article',
  'toolbar.savedAt': 'Saved at {time}',
  'toolbar.ready': 'Ready',
  'toolbar.saving': 'Saving',
  'toolbar.retrySave': 'Retry save',
  'toolbar.newArticle': 'New article',
  'toolbar.shareLink': 'Share link',
  'toolbar.exportPdf': 'Export PDF',
  'toolbar.exporting': 'Exporting',
  'toolbar.language': 'Language',
  'toolbar.switchToDark': 'Switch to dark theme',
  'toolbar.switchToLight': 'Switch to light theme',
  'toolbar.moreActions': 'More article actions',
  'toolbar.mobileDock': 'Article actions',

  'status.newArticleCreated': 'New article created.',
  'status.newArticleFailed': 'A new article could not be created.',
  'status.shareTooLong':
    'This article is too long for a share link. Export a PDF instead.',
  'status.shareCopied': 'Share link copied to the clipboard.',
  'status.shareFailed': 'The share link could not be copied. Try again.',
  'status.pdfExportedOne': 'PDF exported with {count} page.',
  'status.pdfExportedOther': 'PDF exported with {count} pages.',
  'status.pdfFailed': 'The PDF could not be generated. Try again.',
  'status.markdownImported': 'Imported {name} as a new article.',
  'status.markdownImportFailed': 'The Markdown file could not be imported.',

  'editor.title': 'Editor',
  'editor.emptyPlaceholder': 'Start writing in Markdown...',
  'editor.wordCountOne': '{count} word',
  'editor.wordCountOther': '{count} words',
  'editor.slashKey': 'Insert block',
  'editor.slashSettings': 'Slash trigger settings',
  'editor.triggerKey': 'Trigger key',
  'editor.triggerHelp':
    'Use a single character. Type it at the start of a line to open the menu.',
  'editor.slashCommands': 'Slash commands',
  'editor.insert': 'Insert',
  'editor.noBlocks': 'No blocks match this query.',
  'editor.slashHint': 'Arrow keys navigate · Enter inserts · Esc closes',

  'statusBar.articlesOne': '{count} article',
  'statusBar.articlesOther': '{count} articles',
  'statusBar.storage': 'Saved in this browser',

  'workspace.view': 'Writing view',
  'workspace.write': 'Write',
  'workspace.preview': 'Preview',

  'slash.text.label': 'Text',
  'slash.text.description': 'Plain paragraph',
  'slash.heading1.label': 'Heading 1',
  'slash.heading1.description': 'Level one heading',
  'slash.heading2.label': 'Heading 2',
  'slash.heading2.description': 'Level two heading',
  'slash.heading3.label': 'Heading 3',
  'slash.heading3.description': 'Level three heading',
  'slash.bulletList.label': 'Bullet list',
  'slash.bulletList.description': 'Unordered list item',
  'slash.numberedList.label': 'Numbered list',
  'slash.numberedList.description': 'Ordered list item',
  'slash.blockquote.label': 'Blockquote',
  'slash.blockquote.description': 'Quoted paragraph',
  'slash.separator.label': 'Separator',
  'slash.separator.description': 'Horizontal rule',
  'slash.image.label': 'Image',
  'slash.image.description': 'Markdown image',

  'assets.title': 'Assets',
  'assets.images': 'Images',
  'assets.countOne': '{count} image',
  'assets.countOther': '{count} images',
  'assets.expandPanel': 'Expand images panel',
  'assets.collapsePanel': 'Collapse images panel',
  'assets.closeSheet': 'Close images',
  'assets.emptyTitle': 'No images yet',
  'assets.emptyDescription':
    'Images you upload appear here, ready to insert into the article.',
  'assets.uploadLabel': 'Upload images',
  'assets.uploading': 'Uploading images',
  'assets.dropHere': 'Drop images here',
  'assets.uploadHint': 'PNG, JPG, WebP, or SVG up to 20 MB',
  'assets.insert': 'Insert',
  'assets.copyReference': 'Copy reference',
  'assets.delete': 'Delete',
  'assets.copied': 'Copied {reference}',

  'articles.open': 'Manage articles',
  'articles.title': 'Articles',
  'articles.description':
    'Open any article saved in this browser.',
  'articles.close': 'Close articles',
  'articles.loading': 'Loading articles...',
  'articles.empty': 'No articles have been saved yet.',
  'articles.loadFailed': 'The articles could not be loaded. Try again.',
  'articles.editedAt': 'Edited {time}',
  'articles.current': 'Editing',
  'articles.delete': 'Delete',
  'articles.deleteNamed': 'Delete {title}',
  'articles.deleteFailed': 'The article could not be deleted. Try again.',

  'markdownFile.dropTitle': 'Drop your Markdown file',
  'markdownFile.dropDescription':
    'Release anywhere to import it as a new article.',
  'markdownFile.dialogTitle': 'Import Markdown file',
  'markdownFile.dialogDescription':
    '{name} will open as a new article. Your current article will not be changed.',
  'markdownFile.confirm': 'Create article',
  'markdownFile.importing': 'Importing...',
  'markdownFile.cancel': 'Cancel',
  'markdownFile.unsupported':
    'Only Markdown files (.md, .markdown) can be imported.',
  'markdownFile.empty': 'This Markdown file is empty.',
  'markdownFile.readFailed': 'The Markdown file could not be read.',

  'preview.title': 'Preview',
  'preview.live': 'Live',
  'preview.imageUnavailable': 'Image unavailable: {name}',

  'help.open': 'Open Markdown help',
  'help.title': 'Markdown help',
  'help.description':
    'These characters shape the preview. The left side shows the notation; the right side shows how it looks.',
  'help.close': 'Close Markdown help',
  'help.gotIt': 'Got it',
  'help.section.text': 'Text',
  'help.section.lists': 'Lists',
  'help.section.blocks': 'Blocks',
  'help.section.images': 'Images',
  'help.entry.heading1': 'Heading 1',
  'help.entry.heading2': 'Heading 2',
  'help.entry.bold': 'Bold',
  'help.entry.italic': 'Italic',
  'help.entry.inlineCode': 'Inline code',
  'help.entry.link': 'Link',
  'help.entry.bulletList': 'Bullet list',
  'help.entry.numberedList': 'Numbered list',
  'help.entry.taskList': 'Task list',
  'help.entry.blockquote': 'Blockquote',
  'help.entry.separator': 'Separator',
  'help.entry.codeBlock': 'Code block',
  'help.entry.table': 'Table',
  'help.entry.image': 'Local image',
  'help.preview.heading1': 'Heading 1',
  'help.preview.heading2': 'Heading 2',
  'help.preview.bold': 'Bold text',
  'help.preview.italic': 'Italic text',
  'help.preview.inlineCode': 'inline code',
  'help.preview.link': 'Link text',
  'help.preview.bulletItem': 'Bullet item',
  'help.preview.anotherItem': 'Another item',
  'help.preview.firstItem': 'First item',
  'help.preview.secondItem': 'Second item',
  'help.preview.todo': 'Todo',
  'help.preview.done': 'Done',
  'help.preview.quoted': 'Quoted paragraph',
  'help.preview.image': 'Image',
} as const;

export type TranslationKey = keyof typeof EN_TRANSLATIONS;

export const ES_TRANSLATIONS: Record<TranslationKey, string> = {
  'app.documentTitle': 'Peaf',
  'app.loadingWorkspace': 'Cargando el espacio de trabajo',
  'app.sharedArticleTitle': 'Artículo compartido',
  'app.firstArticleTitle': 'Te damos la bienvenida a Peaf',
  'app.firstArticleContent': `# Escribe en Markdown y consérvalo contigo

Peaf guarda tus artículos, tus imágenes y tus preferencias directamente en este navegador. Sin cuenta, sin servidor y sin esperas.

## Local desde el principio

Todo lo que escribes y cada imagen que sueltas en el panel de recursos se guarda de forma local en IndexedDB, así que recargar la página nunca borra tu trabajo.

> Tu texto en Markdown permanece limpio, portátil y listo para compartir o exportar en cualquier momento.

## Qué puedes hacer aquí

- Soltar imágenes en el panel de recursos e insertarlas con enlaces \`asset:\`
- Escribir \`/\` al inicio de una línea para insertar encabezados, listas, citas o imágenes
- Compartir un artículo completo mediante un enlace en la URL
- Exportar la vista previa a un PDF paginado con imágenes incrustadas

## Lista rápida

- [x] Guardado automático en este navegador
- [x] Funciona sin conexión y sin cuenta
- [ ] Escribir tu próximo borrador

## Atajos de teclado

| Atajo | Acción |
| --- | --- |
| Ctrl + S | Guardar ahora |
| Tab | Indentar |
| Ctrl + Z | Deshacer |

\`\`\`ts
export function saludar(nombre: string): string {
  return \`Hola, \${nombre}\`;
}
\`\`\`
`,

  'common.save': 'Guardar',
  'common.reset': 'Restablecer',

  'errors.workspaceLoad': 'No se pudo cargar el espacio de trabajo.',
  'errors.workspaceCaption': 'Error del espacio de trabajo',
  'errors.workspaceTitle': 'No se pudo cargar el espacio de trabajo',
  'errors.reloadWorkspace': 'Recargar espacio de trabajo',
  'errors.sharedLink': 'No se pudo leer el enlace compartido.',
  'errors.save': 'No se pudo guardar el artículo.',
  'errors.clipboard':
    'No se pudo copiar el texto. Comprueba los permisos del portapapeles e inténtalo de nuevo.',
  'errors.assetUpload': 'No se pudo subir la imagen.',
  'errors.assetInvalidType':
    'Este archivo no es una imagen compatible. Usa PNG, JPG, WebP o SVG.',
  'errors.assetTooLarge': 'Esta imagen supera los 20 MB.',
  'errors.assetDelete': 'No se pudo eliminar la imagen.',
  'errors.copyReference': 'No se pudo copiar la referencia. Inténtalo de nuevo.',
  'errors.triggerSave': 'No se pudo guardar la tecla de activación.',

  'toolbar.articleTitle': 'Título del artículo',
  'toolbar.untitledArticle': 'Artículo sin título',
  'toolbar.savedAt': 'Guardado a las {time}',
  'toolbar.ready': 'Listo',
  'toolbar.saving': 'Guardando',
  'toolbar.retrySave': 'Reintentar guardado',
  'toolbar.newArticle': 'Nuevo artículo',
  'toolbar.shareLink': 'Compartir enlace',
  'toolbar.exportPdf': 'Exportar PDF',
  'toolbar.exporting': 'Exportando',
  'toolbar.language': 'Idioma',
  'toolbar.switchToDark': 'Cambiar al tema oscuro',
  'toolbar.switchToLight': 'Cambiar al tema claro',
  'toolbar.moreActions': 'Más acciones del artículo',
  'toolbar.mobileDock': 'Acciones del artículo',

  'status.newArticleCreated': 'Se creó un artículo nuevo.',
  'status.newArticleFailed': 'No se pudo crear un artículo nuevo.',
  'status.shareTooLong':
    'Este artículo es demasiado largo para un enlace compartido. Exporta un PDF en su lugar.',
  'status.shareCopied': 'Enlace compartido copiado al portapapeles.',
  'status.shareFailed': 'No se pudo copiar el enlace compartido. Inténtalo de nuevo.',
  'status.pdfExportedOne': 'PDF exportado con {count} página.',
  'status.pdfExportedOther': 'PDF exportado con {count} páginas.',
  'status.pdfFailed': 'No se pudo generar el PDF. Inténtalo de nuevo.',
  'status.markdownImported': 'Se importó {name} como un artículo nuevo.',
  'status.markdownImportFailed':
    'No se pudo importar el archivo Markdown.',

  'editor.title': 'Editor',
  'editor.emptyPlaceholder': 'Empieza a escribir en Markdown...',
  'editor.wordCountOne': '{count} palabra',
  'editor.wordCountOther': '{count} palabras',
  'editor.slashKey': 'Para insertar bloques presiona',
  'editor.slashSettings': 'Ajustes de la tecla de comando',
  'editor.triggerKey': 'Tecla de activación',
  'editor.triggerHelp':
    'Usa un solo carácter. Escríbelo al principio de una línea para abrir el menú.',
  'editor.slashCommands': 'Comandos de barra',
  'editor.insert': 'Insertar',
  'editor.noBlocks': 'Ningún bloque coincide con esta búsqueda.',
  'editor.slashHint': 'Flechas para navegar · Intro para insertar · Esc para cerrar',

  'statusBar.articlesOne': '{count} artículo',
  'statusBar.articlesOther': '{count} artículos',
  'statusBar.storage': 'Guardado en este navegador',

  'workspace.view': 'Vista de escritura',
  'workspace.write': 'Escribir',
  'workspace.preview': 'Vista previa',

  'slash.text.label': 'Texto',
  'slash.text.description': 'Párrafo simple',
  'slash.heading1.label': 'Encabezado 1',
  'slash.heading1.description': 'Encabezado de nivel uno',
  'slash.heading2.label': 'Encabezado 2',
  'slash.heading2.description': 'Encabezado de nivel dos',
  'slash.heading3.label': 'Encabezado 3',
  'slash.heading3.description': 'Encabezado de nivel tres',
  'slash.bulletList.label': 'Lista con viñetas',
  'slash.bulletList.description': 'Elemento de lista sin orden',
  'slash.numberedList.label': 'Lista numerada',
  'slash.numberedList.description': 'Elemento de lista ordenada',
  'slash.blockquote.label': 'Cita',
  'slash.blockquote.description': 'Párrafo citado',
  'slash.separator.label': 'Separador',
  'slash.separator.description': 'Línea horizontal',
  'slash.image.label': 'Imagen',
  'slash.image.description': 'Imagen de Markdown',

  'assets.title': 'Recursos',
  'assets.images': 'Imágenes',
  'assets.countOne': '{count} imagen',
  'assets.countOther': '{count} imágenes',
  'assets.expandPanel': 'Expandir el panel de imágenes',
  'assets.collapsePanel': 'Contraer el panel de imágenes',
  'assets.closeSheet': 'Cerrar imágenes',
  'assets.emptyTitle': 'Aún no hay imágenes',
  'assets.emptyDescription':
    'Las imágenes que subas aparecerán aquí, listas para insertarlas en el artículo.',
  'assets.uploadLabel': 'Subir imágenes',
  'assets.uploading': 'Subiendo imágenes',
  'assets.dropHere': 'Suelta las imágenes aquí',
  'assets.uploadHint': 'PNG, JPG, WebP o SVG de hasta 20 MB',
  'assets.insert': 'Insertar',
  'assets.copyReference': 'Copiar referencia',
  'assets.delete': 'Eliminar',
  'assets.copied': 'Se copió {reference}',

  'articles.open': 'Gestionar artículos',
  'articles.title': 'Artículos',
  'articles.description':
    'Abre cualquier artículo guardado en este navegador.',
  'articles.close': 'Cerrar artículos',
  'articles.loading': 'Cargando artículos...',
  'articles.empty': 'Aún no hay artículos guardados.',
  'articles.loadFailed': 'No se pudieron cargar los artículos. Inténtalo de nuevo.',
  'articles.editedAt': 'Editado {time}',
  'articles.current': 'Editando',
  'articles.delete': 'Eliminar',
  'articles.deleteNamed': 'Eliminar {title}',
  'articles.deleteFailed': 'No se pudo eliminar el artículo. Inténtalo de nuevo.',

  'markdownFile.dropTitle': 'Suelta tu archivo Markdown',
  'markdownFile.dropDescription':
    'Suéltalo en cualquier lugar para importarlo como un artículo nuevo.',
  'markdownFile.dialogTitle': 'Importar archivo Markdown',
  'markdownFile.dialogDescription':
    '{name} se abrirá como un artículo nuevo. El artículo actual no cambiará.',
  'markdownFile.confirm': 'Crear artículo',
  'markdownFile.importing': 'Importando...',
  'markdownFile.cancel': 'Cancelar',
  'markdownFile.unsupported':
    'Solo se pueden importar archivos Markdown (.md, .markdown).',
  'markdownFile.empty': 'Este archivo Markdown está vacío.',
  'markdownFile.readFailed': 'No se pudo leer el archivo Markdown.',

  'preview.title': 'Vista previa',
  'preview.live': 'En vivo',
  'preview.imageUnavailable': 'Imagen no disponible: {name}',

  'help.open': 'Abrir la ayuda de Markdown',
  'help.title': 'Ayuda de Markdown',
  'help.description':
    'Estos caracteres dan forma a la vista previa. A la izquierda se muestra la notación; a la derecha, cómo se ve.',
  'help.close': 'Cerrar la ayuda de Markdown',
  'help.gotIt': 'Entendido',
  'help.section.text': 'Texto',
  'help.section.lists': 'Listas',
  'help.section.blocks': 'Bloques',
  'help.section.images': 'Imágenes',
  'help.entry.heading1': 'Encabezado 1',
  'help.entry.heading2': 'Encabezado 2',
  'help.entry.bold': 'Negrita',
  'help.entry.italic': 'Cursiva',
  'help.entry.inlineCode': 'Código en línea',
  'help.entry.link': 'Enlace',
  'help.entry.bulletList': 'Lista con viñetas',
  'help.entry.numberedList': 'Lista numerada',
  'help.entry.taskList': 'Lista de tareas',
  'help.entry.blockquote': 'Cita',
  'help.entry.separator': 'Separador',
  'help.entry.codeBlock': 'Bloque de código',
  'help.entry.table': 'Tabla',
  'help.entry.image': 'Imagen local',
  'help.preview.heading1': 'Encabezado 1',
  'help.preview.heading2': 'Encabezado 2',
  'help.preview.bold': 'Texto en negrita',
  'help.preview.italic': 'Texto en cursiva',
  'help.preview.inlineCode': 'código en línea',
  'help.preview.link': 'Texto del enlace',
  'help.preview.bulletItem': 'Elemento con viñeta',
  'help.preview.anotherItem': 'Otro elemento',
  'help.preview.firstItem': 'Primer elemento',
  'help.preview.secondItem': 'Segundo elemento',
  'help.preview.todo': 'Pendiente',
  'help.preview.done': 'Hecho',
  'help.preview.quoted': 'Párrafo citado',
  'help.preview.image': 'Imagen',
};

export const TRANSLATIONS: Record<Language, Record<TranslationKey, string>> = {
  en: EN_TRANSLATIONS,
  es: ES_TRANSLATIONS,
};

export interface LanguageStorage {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

export function is_language(value: unknown): value is Language {
  return value === 'en' || value === 'es';
}

export function language_from_locale(locale: string | null | undefined): Language {
  return typeof locale === 'string' && /^es\b/i.test(locale) ? 'es' : DEFAULT_LANGUAGE;
}

export function resolve_language(
  stored: string | null,
  locale: string | null | undefined,
): Language {
  return is_language(stored) ? stored : language_from_locale(locale);
}

export function read_stored_language(storage: LanguageStorage): Language | null {
  try {
    const value = storage.getItem(LANGUAGE_STORAGE_KEY);
    return is_language(value) ? value : null;
  } catch {
    return null;
  }
}

export function persist_language(storage: LanguageStorage, language: Language): void {
  try {
    storage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch {
    // A blocked storage must not prevent the language from switching in memory.
  }
}

export function translate(
  language: Language,
  key: TranslationKey,
  values: TranslationValues = {},
): string {
  const template = TRANSLATIONS[language][key] ?? EN_TRANSLATIONS[key];

  return template.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
    Object.prototype.hasOwnProperty.call(values, name)
      ? String(values[name])
      : placeholder,
  );
}

export function create_translator(language: Language): Translator {
  return (key, values) => translate(language, key, values);
}

function get_browser_language(): string | null {
  if (typeof navigator === 'undefined') {
    return null;
  }

  return navigator.languages?.[0] ?? navigator.language ?? null;
}

function get_browser_storage(): LanguageStorage | null {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function apply_language(language: Language): void {
  if (typeof document === 'undefined') {
    return;
  }

  document.documentElement.lang = language;
  document.title = translate(language, 'app.documentTitle');
}

function detect_language(): Language {
  const storage = get_browser_storage();
  const stored = storage ? read_stored_language(storage) : null;
  return resolve_language(stored, get_browser_language());
}

let current_language: Language = detect_language();
const listeners = new Set<() => void>();

export function get_language(): Language {
  return current_language;
}

export function set_language(language: Language): void {
  if (!is_language(language) || language === current_language) {
    return;
  }

  current_language = language;

  const storage = get_browser_storage();

  if (storage) {
    persist_language(storage, language);
  }

  apply_language(language);
  listeners.forEach((listener) => listener());
}

export function subscribe_language(listener: () => void): () => void {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

apply_language(current_language);
