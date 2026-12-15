import { describe, expect, test } from 'bun:test';
import { createIframe, createMapDocument } from './iframe.js';

const HOSTILE = `It's "quoted" & <img src=x onerror=alert(1)></script><script>alert(2)</script>`;

const decodeAttribute = (value: string) =>
  value
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');

const srcdocOf = (iframe: string) => {
  const match = /^<iframe srcdoc="([^"]*)" width/.exec(iframe);
  if (!match?.[1]) throw new Error('srcdoc attribute not found or broken out of');
  return decodeAttribute(match[1]);
};

const dataOf = (doc: string) => {
  const match = /var data = (.*);\n/.exec(doc);
  if (!match?.[1]) throw new Error('data not found');
  return JSON.parse(match[1]);
};

describe('createIframe', () => {
  const iframe = createIframe({ markers: [{ position: [50, 14], message: HOSTILE }] });

  test('the srcdoc attribute cannot be broken out of', () => {
    expect(iframe.match(/"/g)).toHaveLength(8); // only srcdoc, width, height, frameborder
    expect(iframe).not.toContain('<img');
    expect(iframe).not.toContain('<script');
  });

  test('srcdoc decodes to exactly the map document', () => {
    expect(srcdocOf(iframe)).toBe(
      createMapDocument({ markers: [{ position: [50, 14], message: HOSTILE }] }),
    );
  });

  test('the map document contains only its own two script elements', () => {
    expect(srcdocOf(iframe).match(/<script/g)).toHaveLength(2);
  });

  test('marker data round-trips unchanged', () => {
    expect(dataOf(srcdocOf(iframe)).markers).toEqual([{ position: [50, 14], message: HOSTILE }]);
  });
});

describe('createMapDocument', () => {
  test('uses defaults for center and zoom', () => {
    const data = dataOf(createMapDocument({}));
    expect(data.center).toEqual([49.741974, 15.337749]);
    expect(data.zoom).toBe(6);
    expect(data.markers).toEqual([]);
  });

  test('renders popups as text, not HTML', () => {
    const doc = createMapDocument({ markers: [{ position: [50, 14], message: 'x' }] });
    expect(doc).toContain('popup.textContent = m.message');
    expect(doc).not.toContain('bindPopup(m.message');
  });
});
