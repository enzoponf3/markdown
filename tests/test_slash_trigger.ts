import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SlashTriggerButton } from '../src/components/editor/SlashTriggerButton';

const noop = () => {};

describe('slash trigger control', () => {
  it('shows the configured key as text beside a labelled icon', () => {
    const html = renderToStaticMarkup(
      createElement(SlashTriggerButton, {
        trigger: '/',
        on_trigger_change: noop,
      }),
    );

    expect(html).toContain('button-base button-ghost');
    expect(html).toContain('aria-haspopup="dialog"');
    expect(html).toContain('<svg');
    expect(html).toContain('/');
    expect(html).toContain('Insert block');
  });
});
