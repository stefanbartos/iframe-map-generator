import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import {
  LARGE_CODE_BYTES,
  MAX_HEIGHT,
  MIN_HEIGHT,
  buildEmbedCode,
  buildEmbedUrl,
  clampHeight,
  formatSize,
} from './embed-code';

describe('buildEmbedCode', () => {
  test('builds an iframe with the source and height', () => {
    const code = buildEmbedCode('https://example.com/embed.html#m=abc', 450);
    expect(code).toStartWith('<iframe src="https://example.com/embed.html#m=abc"');
    expect(code).toContain('height="450"');
    expect(code).toEndWith('></iframe>');
  });

  test('escapes & and " in the source', () => {
    const code = buildEmbedCode('https://example.com/?a=1&b="x"', 300);
    expect(code).toContain('src="https://example.com/?a=1&amp;b=&quot;x&quot;"');
  });
});

describe('clampHeight', () => {
  test.each([
    [450, 450],
    [450.4, 450],
    [450.6, 451],
    [0, MIN_HEIGHT],
    [-100, MIN_HEIGHT],
    [MAX_HEIGHT + 1, MAX_HEIGHT],
    [MIN_HEIGHT, MIN_HEIGHT],
    [MAX_HEIGHT, MAX_HEIGHT],
  ])('clampHeight(%p) is %p', (input, expected) => {
    expect(clampHeight(input)).toBe(expected);
  });
});

describe('formatSize', () => {
  test.each([
    [0, '0 B'],
    [1023, '1023 B'],
    [1024, '1.0 KB'],
    [1536, '1.5 KB'],
    [LARGE_CODE_BYTES, '32.0 KB'],
  ])('formatSize(%p) is %p', (bytes, expected) => {
    expect(formatSize(bytes)).toBe(expected);
  });
});

describe('buildEmbedUrl', () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'location');

  beforeEach(() => {
    Object.defineProperty(globalThis, 'location', {
      configurable: true,
      value: new URL('https://example.github.io/iframe-map-generator/?x=1#old'),
    });
  });

  afterEach(() => {
    if (original) {
      Object.defineProperty(globalThis, 'location', original);
    } else {
      Reflect.deleteProperty(globalThis, 'location');
    }
  });

  test('points to embed.html next to the editor with the fragment', () => {
    expect(buildEmbedUrl('m=abc')).toBe(
      'https://example.github.io/iframe-map-generator/embed.html#m=abc',
    );
  });
});
