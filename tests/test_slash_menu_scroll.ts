import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { scroll_delta_to_reveal } from '../src/components/editor/slash-menu-scroll';

describe('slash menu scroll helper', () => {
  it('leaves an option that is already visible in place', () => {
    expect(scroll_delta_to_reveal(0, 100, 10, 40)).toBe(0);
    expect(scroll_delta_to_reveal(0, 100, 0, 100)).toBe(0);
  });

  it('moves the list up when the option is above the viewport', () => {
    expect(scroll_delta_to_reveal(20, 120, 0, 30)).toBe(-20);
  });

  it('moves the list down when the option is below the viewport', () => {
    expect(scroll_delta_to_reveal(0, 100, 80, 130)).toBe(30);
  });

  it('wires the helper into the active option', () => {
    const source = readFileSync(
      new URL('../src/components/editor/SlashCommandMenu.tsx', import.meta.url),
      'utf8',
    );

    expect(source).toContain('scroll_delta_to_reveal');
    expect(source).toContain('list.scrollTop += delta');
  });
});
