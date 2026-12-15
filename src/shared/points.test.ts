import { describe, expect, test } from 'bun:test';
import {
  DESCRIPTION_MAX_LENGTH,
  MAX_POINTS,
  TITLE_MAX_LENGTH,
  createPoint,
  parsePoints,
  roundCoordinate,
  serializePoints,
} from './points';

const withoutIds = (points: readonly { id: string }[]): unknown[] =>
  points.map(({ id: _id, ...rest }) => rest);

describe('roundCoordinate', () => {
  test('rounds to six decimals', () => {
    expect(roundCoordinate(49.123456789)).toBe(49.123457);
    expect(roundCoordinate(-15.0000004)).toBe(-15);
  });
});

describe('createPoint', () => {
  test('rounds coordinates, defaults text and assigns unique ids', () => {
    const first = createPoint({ lat: 50.12345678, lng: 14.98765432 });
    const second = createPoint({ lat: 0, lng: 0 });
    expect(first).toMatchObject({ description: '', lat: 50.123457, lng: 14.987654, title: '' });
    expect(first.id).not.toBe(second.id);
  });
});

describe('parsePoints', () => {
  test.each([[null], [undefined], ['text'], [42], [[]], [{}]])('returns [] for %p', (data) => {
    expect(parsePoints(data)).toEqual([]);
  });

  test('rejects an unknown format version', () => {
    expect(parsePoints({ points: [[1, 2, 'a']], version: 2 })).toEqual([]);
  });

  test('rejects points that are not an array', () => {
    expect(parsePoints({ points: 'nope', version: 1 })).toEqual([]);
  });

  test('parses valid points and defaults the description', () => {
    const points = parsePoints({
      points: [
        [50, 14, 'Prague', 'Capital'],
        [49.2, 16.6, 'Brno'],
      ],
      version: 1,
    });
    expect(withoutIds(points)).toEqual([
      { description: 'Capital', lat: 50, lng: 14, title: 'Prague' },
      { description: '', lat: 49.2, lng: 16.6, title: 'Brno' },
    ]);
  });

  test('drops malformed entries and keeps the rest', () => {
    const points = parsePoints({
      points: [
        'not a tuple',
        [91, 0, 'latitude too large'],
        [0, -181, 'longitude too small'],
        [Number.NaN, 0, 'NaN'],
        [0, Number.POSITIVE_INFINITY, 'Infinity'],
        ['1', 2, 'string coordinate'],
        [1, 2, 3],
        [1, 2, 'numeric description', 4],
        [90, -180, 'edge'],
      ],
      version: 1,
    });
    expect(points.map(({ title }) => title)).toEqual(['edge']);
  });

  test('truncates long text', () => {
    const [point] = parsePoints({
      points: [[0, 0, 't'.repeat(TITLE_MAX_LENGTH + 10), 'd'.repeat(DESCRIPTION_MAX_LENGTH + 10)]],
      version: 1,
    });
    expect(point?.title).toHaveLength(TITLE_MAX_LENGTH);
    expect(point?.description).toHaveLength(DESCRIPTION_MAX_LENGTH);
  });

  test(`keeps at most ${String(MAX_POINTS)} points`, () => {
    const points = Array.from({ length: MAX_POINTS + 5 }, () => [0, 0, 'p']);
    expect(parsePoints({ points, version: 1 })).toHaveLength(MAX_POINTS);
  });
});

describe('serializePoints', () => {
  test('trims text and omits an empty description', () => {
    const serialized = serializePoints([
      createPoint({ description: '  Capital ', lat: 50, lng: 14, title: ' Prague ' }),
      createPoint({ description: '   ', lat: 49.2, lng: 16.6, title: 'Brno' }),
    ]);
    expect(serialized).toEqual({
      points: [
        [50, 14, 'Prague', 'Capital'],
        [49.2, 16.6, 'Brno'],
      ],
      version: 1,
    });
  });

  test('rounds coordinates', () => {
    const point = { ...createPoint({ lat: 0, lng: 0 }), lat: 1.12345678, lng: 2.98765432 };
    expect(serializePoints([point]).points).toEqual([[1.123457, 2.987654, '']]);
  });

  test('round-trips through parsePoints', () => {
    const points = [
      createPoint({ description: 'Capital', lat: 50.087465, lng: 14.421254, title: 'Prague' }),
      createPoint({ lat: -33.856784, lng: 151.215297, title: 'Sydney' }),
    ];
    expect(withoutIds(parsePoints(serializePoints(points)))).toEqual(withoutIds(points));
  });
});
