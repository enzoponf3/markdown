import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { HELP_SECTIONS } from '../src/components/help/help-entries';
import { HelpButton } from '../src/components/help/HelpButton';
import { translate } from '../src/services/i18n.service';

describe('markdown help content', () => {
  it('covers the basic markdown constructs', () => {
    const kinds = HELP_SECTIONS.flatMap((section) =>
      section.entries.map((entry) => entry.preview),
    );

    expect(kinds).toEqual(
      expect.arrayContaining([
        'heading-1',
        'heading-2',
        'bold',
        'italic',
        'inline-code',
        'link',
        'bullet-list',
        'numbered-list',
        'task-list',
        'blockquote',
        'separator',
        'code-block',
        'table',
        'image',
      ]),
    );
  });

  it('gives every entry a label, notation and a unique key', () => {
    const notations = HELP_SECTIONS.flatMap((section) =>
      section.entries.map((entry) => entry.notation),
    );

    expect(notations.length).toBeGreaterThan(0);
    expect(new Set(notations).size).toBe(notations.length);

    for (const section of HELP_SECTIONS) {
      expect(translate('en', section.title_key).length).toBeGreaterThan(0);
      expect(translate('es', section.title_key).length).toBeGreaterThan(0);

      for (const entry of section.entries) {
        expect(translate('en', entry.label_key).length).toBeGreaterThan(0);
        expect(translate('es', entry.label_key).length).toBeGreaterThan(0);
        expect(entry.notation.trim().length).toBeGreaterThan(0);
      }
    }
  });
});

describe('help button', () => {
  it('renders a fixed circular trigger and a closed native modal', () => {
    const html = renderToStaticMarkup(createElement(HelpButton));

    expect(html).toContain('Open Markdown help');
    expect(html).toContain('fixed');
    expect(html).toContain('rounded-full');
    expect(html).toContain('<dialog');
    expect(html).toContain('aria-labelledby="markdown-help-title"');
    expect(html).toContain('**Bold text**');
  });
});
