import { describe, expect, test } from 'bun:test';
import { escapeHtml, serializeForScript } from './escape.js';

describe('escapeHtml', () => {
  test('escapes all HTML-significant characters', () => {
    expect(escapeHtml(`<a href="x" title='y'>&</a>`)).toBe(
      '&lt;a href=&quot;x&quot; title=&#39;y&#39;&gt;&amp;&lt;/a&gt;',
    );
  });

  test('leaves other text untouched', () => {
    expect(escapeHtml('Toto je Praha – ěščřžýáíé')).toBe('Toto je Praha – ěščřžýáíé');
  });
});

describe('serializeForScript', () => {
  test('cannot close the script element', () => {
    const out = serializeForScript({ m: '</script><script>alert(1)</script>' });
    expect(out).not.toContain('<');
    expect(JSON.parse(out)).toEqual({ m: '</script><script>alert(1)</script>' });
  });

  test('escapes line and paragraph separators', () => {
    const out = serializeForScript('a\u2028b\u2029c');
    expect(out).toBe('"a\\u2028b\\u2029c"');
    expect(JSON.parse(out)).toBe('a\u2028b\u2029c');
  });
});
