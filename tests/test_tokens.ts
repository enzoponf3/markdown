import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

type RGB = readonly [number, number, number];

const css = readFileSync(
  new URL('../src/styles/globals.css', import.meta.url),
  'utf8',
);

function read_block(selector: string): string {
  const match = css.match(new RegExp(`${selector}\\s*\\{([^}]*)\\}`));

  if (!match) {
    throw new Error(`Missing ${selector} block.`);
  }

  return match[1];
}

function read_tokens(selector: string): Record<string, string> {
  const tokens: Record<string, string> = {};

  for (const line of read_block(selector).split('\n')) {
    const declaration = line.match(/--([\w-]+)\s*:\s*([^;]+);/);

    if (declaration) {
      tokens[`--${declaration[1]}`] = declaration[2].trim();
    }
  }

  return tokens;
}

function parse_color(value: string): RGB {
  const hex = value.match(/^#([0-9a-f]{6})$/i);

  if (hex) {
    const number = Number.parseInt(hex[1], 16);

    return [(number >> 16) & 255, (number >> 8) & 255, number & 255];
  }

  const hsl = value.match(
    /^hsl\(\s*([\d.]+)\s+([\d.]+)%\s+([\d.]+)%\s*\)$/i,
  );

  if (!hsl) {
    throw new Error(`Unsupported color ${value}`);
  }

  const hue = Number(hsl[1]) / 60;
  const saturation = Number(hsl[2]) / 100;
  const lightness = Number(hsl[3]) / 100;
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const secondary = chroma * (1 - Math.abs((hue % 2) - 1));
  const offset = lightness - chroma / 2;
  let channels: [number, number, number];

  if (hue < 1) channels = [chroma, secondary, 0];
  else if (hue < 2) channels = [secondary, chroma, 0];
  else if (hue < 3) channels = [0, chroma, secondary];
  else if (hue < 4) channels = [0, secondary, chroma];
  else if (hue < 5) channels = [secondary, 0, chroma];
  else channels = [chroma, 0, secondary];

  return channels.map((channel) => Math.round((channel + offset) * 255)) as unknown as RGB;
}

function linear(channel: number): number {
  const value = channel / 255;

  return value <= 0.03928
    ? value / 12.92
    : ((value + 0.055) / 1.055) ** 2.4;
}

function luminance([red, green, blue]: RGB): number {
  return 0.2126 * linear(red) + 0.7152 * linear(green) + 0.0722 * linear(blue);
}

function contrast(foreground: string, background: string): number {
  const first = luminance(parse_color(foreground));
  const second = luminance(parse_color(background));
  const lighter = Math.max(first, second);
  const darker = Math.min(first, second);

  return (lighter + 0.05) / (darker + 0.05);
}

const light = read_tokens(':root');
const dark = read_tokens('\\[data-theme="dark"\\]');

describe('theme token contrast', () => {
  it('keeps primary button labels above AA in both themes', () => {
    expect(contrast(light['--on-primary'], light['--primary'])).toBeGreaterThanOrEqual(4.5);
    expect(contrast(light['--on-primary'], light['--primary-hover'])).toBeGreaterThanOrEqual(4.5);
    expect(contrast(dark['--on-primary'], dark['--primary'])).toBeGreaterThanOrEqual(4.5);
    expect(contrast(dark['--on-primary'], dark['--primary-hover'])).toBeGreaterThanOrEqual(4.5);
  });

  it('keeps subtle text above AA on muted surfaces', () => {
    expect(contrast(light['--ink-subtle'], light['--surface-muted'])).toBeGreaterThanOrEqual(4.5);
    expect(contrast(light['--ink-subtle'], light['--surface'])).toBeGreaterThanOrEqual(4.5);
    expect(contrast(dark['--ink-subtle'], dark['--surface-muted'])).toBeGreaterThanOrEqual(4.5);
    expect(contrast(dark['--ink-subtle'], dark['--surface'])).toBeGreaterThanOrEqual(4.5);
  });

  it('keeps panel borders visible against their surface', () => {
    expect(contrast(light['--line'], light['--surface'])).toBeGreaterThanOrEqual(1.5);
    expect(contrast(dark['--line'], dark['--surface'])).toBeGreaterThanOrEqual(1.5);
    expect(contrast(light['--line-strong'], light['--surface'])).toBeGreaterThan(
      contrast(light['--line'], light['--surface']),
    );
  });
});

describe('control and motion guards', () => {
  it('grows every control to 44px below the desktop breakpoint', () => {
    expect(css).toMatch(/\.button-base\s*\{[^}]*min-h-11/);
    expect(css).toMatch(/\.button-base\s*\{[^}]*min-w-11/);
    expect(css).toMatch(
      /@media \(min-width: 64rem\)\s*\{[\s\S]*?\.button-base\s*\{[\s\S]*?min-height: 0/,
    );
  });

  it('stops motion when the visitor asks for it', () => {
    expect(css).toContain('@media (prefers-reduced-motion: reduce)');
    expect(css).toMatch(
      /\.button-base,\s*\n\s*\.button-base:active\s*\{\s*transform: none !important;/,
    );
    expect(css).toMatch(
      /\.interactive-card,\s*\n\s*\.interactive-card:hover,\s*\n\s*\.interactive-card:active\s*\{\s*transform: none !important;/,
    );
  });

  it('uses 150ms hover transitions, 0.98 press feedback, and 2px card lift', () => {
    expect(css).toMatch(/\.button-base\s*\{[^}]*duration-150/);
    expect(css).toMatch(/\.button-base\s*\{[^}]*active:scale-\[0\.98\]/);
    expect(css).toMatch(/\.button-base\s*\{[^}]*active:duration-100/);
    expect(css).toMatch(/\.button-base\s*\{[^}]*focus-visible:outline-2/);
    expect(css).toMatch(/\.interactive-card\s*\{[^}]*duration-150/);
    expect(css).toMatch(/\.interactive-card\s*\{[^}]*hover:-translate-y-0\.5/);
  });
});
