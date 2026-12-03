import { markdownLanguage } from '@codemirror/lang-markdown';
import { describe, expect, it } from 'vitest';

function collect_node_names(source: string): string[] {
  const names: string[] = [];

  markdownLanguage.parser.parse(source).iterate({
    enter(node) {
      names.push(node.name);
    },
  });

  return names;
}

describe('markdown editor language', () => {
  it('parses GitHub Flavored Markdown tables', () => {
    const names = collect_node_names('| A | B |\n| - | - |\n| 1 | 2 |');

    expect(names).toContain('Table');
    expect(names).toContain('TableHeader');
  });

  it('parses GitHub Flavored Markdown task lists', () => {
    const names = collect_node_names('- [ ] todo\n- [x] done');

    expect(names).toContain('Task');
    expect(names).toContain('TaskMarker');
  });
});
