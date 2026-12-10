import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read_project_file = (relative_path: string) =>
  readFileSync(new URL(relative_path, import.meta.url), 'utf8');

const css = read_project_file('../src/styles/globals.css');
const main_source = read_project_file('../src/app/main.tsx');
const brand_identity = read_project_file('../docs/brand-identity.md');
const package_json = JSON.parse(read_project_file('../package.json')) as {
  dependencies: Record<string, string>;
};

function rule(selector: string): string {
  const start = css.indexOf(`${selector} {`);
  if (start === -1) {
    throw new Error(`Missing rule for ${selector}`);
  }
  return css.slice(start, css.indexOf('}', start));
}

describe('ibm plex typography', () => {
  it('ships the IBM Plex font packages without Geist', () => {
    expect(package_json.dependencies['@fontsource/ibm-plex-sans']).toBeTruthy();
    expect(package_json.dependencies['@fontsource/ibm-plex-serif']).toBeTruthy();
    expect(package_json.dependencies['@fontsource/ibm-plex-mono']).toBeTruthy();
    expect(package_json.dependencies['@fontsource-variable/geist']).toBeUndefined();
    expect(
      package_json.dependencies['@fontsource-variable/geist-mono'],
    ).toBeUndefined();
  });

  it('imports the weights used by the interface, preview and code', () => {
    expect(main_source).toContain("@fontsource/ibm-plex-sans/400.css");
    expect(main_source).toContain("@fontsource/ibm-plex-sans/500.css");
    expect(main_source).toContain("@fontsource/ibm-plex-sans/600.css");
    expect(main_source).toContain("@fontsource/ibm-plex-sans/700.css");
    expect(main_source).toContain("@fontsource/ibm-plex-serif/400.css");
    expect(main_source).toContain("@fontsource/ibm-plex-serif/600.css");
    expect(main_source).toContain("@fontsource/ibm-plex-mono/400.css");
    expect(main_source).not.toContain('geist');
  });

  it('defines the sans, serif and mono families as theme tokens', () => {
    const theme = css.slice(css.indexOf('@theme {'), css.indexOf('}', css.indexOf('@theme {')));

    expect(theme).toContain('--font-sans: "IBM Plex Sans"');
    expect(theme).toContain('--font-serif: "IBM Plex Serif"');
    expect(theme).toContain('--font-mono: "IBM Plex Mono"');
    expect(css).not.toContain('Geist');
  });

  it('sets the paper preview in the serif face and code in mono', () => {
    expect(rule('.markdown-body')).toContain('font-serif');
    expect(rule('.markdown-body code')).toContain('font-mono');
    expect(rule('.markdown-body pre')).toContain('font-mono');
  });

  it('documents the typography decision in the brand notes', () => {
    expect(brand_identity).toContain('IBM Plex Sans');
    expect(brand_identity).toContain('IBM Plex Serif');
    expect(brand_identity).toContain('IBM Plex Mono');
  });
});
