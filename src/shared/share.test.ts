import { describe, expect, test } from 'bun:test';
import { createPoint } from './points';
import { decodePoints, encodePoints } from './share';

const withoutIds = (points: readonly { id: string }[] | null): unknown[] | null =>
  points?.map(({ id: _id, ...rest }) => rest) ?? null;

const points = [
  createPoint({ description: 'Capital', lat: 50.087465, lng: 14.421254, title: 'Praha' }),
  createPoint({ lat: 49.19506, lng: 16.606837, title: 'Brno – náměstí 🗺️' }),
];

/** Deflates and base64url-encodes text the way share.ts does, to craft fragments by hand. */
async function fragmentFor(text: string): Promise<string> {
  const stream = new Blob([text]).stream().pipeThrough(new CompressionStream('deflate-raw'));
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
  return `m=${Buffer.from(bytes).toString('base64url')}`;
}

describe('encodePoints', () => {
  test('produces a URL-safe m= fragment', async () => {
    const fragment = await encodePoints(points);
    expect(fragment).toMatch(/^m=[\w-]+$/u);
  });
});

describe('decodePoints', () => {
  test('round-trips encoded points, including non-ASCII text', async () => {
    const fragment = await encodePoints(points);
    expect(withoutIds(await decodePoints(fragment))).toEqual(withoutIds(points));
  });

  test('round-trips an empty map', async () => {
    expect(await decodePoints(await encodePoints([]))).toEqual([]);
  });

  test('finds the fragment in a URL, a hash and an embed code', async () => {
    const fragment = await encodePoints(points);
    const url = `https://example.com/map/embed.html#${fragment}`;
    const inputs = [
      fragment,
      `#${fragment}`,
      `  ${url}\n`,
      `<iframe src="${url}" title="Map" width="100%" height="450"></iframe>`,
    ];
    for (const input of inputs) {
      // oxlint-disable-next-line no-await-in-loop
      expect(withoutIds(await decodePoints(input))).toEqual(withoutIds(points));
    }
  });

  test.each(['', 'https://example.com/', '#other=abc', 'm=', 'xm=abc'])(
    'returns null without map data: %p',
    async (input) => {
      expect(await decodePoints(input)).toBeNull();
    },
  );

  test('returns null for invalid base64', async () => {
    expect(await decodePoints('m=A')).toBeNull();
  });

  test('returns null for data that is not deflate', async () => {
    expect(await decodePoints('m=________')).toBeNull();
  });

  test('returns null for data that is not JSON', async () => {
    expect(await decodePoints(await fragmentFor('not json'))).toBeNull();
  });

  test('drops malformed points from valid JSON', async () => {
    const fragment = await fragmentFor(
      JSON.stringify({
        points: [
          [999, 0, 'bad'],
          [1, 2, 'good'],
        ],
        version: 1,
      }),
    );
    expect(withoutIds(await decodePoints(fragment))).toEqual([
      { description: '', lat: 1, lng: 2, title: 'good' },
    ]);
  });

  test('rejects data that decompresses beyond the size limit', async () => {
    // Valid JSON padded with whitespace: tiny when compressed, over 1 MB when decompressed.
    const bomb = `{"version":1,"points":[]${' '.repeat(2_000_000)}}`;
    const fragment = await fragmentFor(bomb);
    expect(fragment.length).toBeLessThan(10_000);
    expect(await decodePoints(fragment)).toBeNull();
  });
});
