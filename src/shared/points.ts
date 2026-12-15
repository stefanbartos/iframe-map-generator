interface MapPoint {
  id: string;
  lat: number;
  lng: number;
  title: string;
  description: string;
}

/** Compact wire format: one tuple per point. */
type SerializedPoint = [lat: number, lng: number, title: string, description?: string];

interface SerializedMap {
  version: 1;
  points: SerializedPoint[];
}

const FORMAT_VERSION = 1;
const TITLE_MAX_LENGTH = 100;
const DESCRIPTION_MAX_LENGTH = 500;
const MAX_POINTS = 500;
const MAX_LATITUDE = 90;
const MAX_LONGITUDE = 180;
/** Six decimals is about 10 cm, more than enough for a map pin. */
const COORDINATE_SCALE = 1e6;

/** Geographic center of Czechia: the initial view when there are no points. */
const DEFAULT_CENTER: [number, number] = [49.741974, 15.337749];
const DEFAULT_ZOOM = 7;

function roundCoordinate(value: number): number {
  return Math.round(value * COORDINATE_SCALE) / COORDINATE_SCALE;
}

function createPoint({
  lat,
  lng,
  title = '',
  description = '',
}: Readonly<{ lat: number; lng: number; title?: string; description?: string }>): MapPoint {
  return {
    description,
    id: crypto.randomUUID(),
    lat: roundCoordinate(lat),
    lng: roundCoordinate(lng),
    title,
  };
}

function isCoordinate(value: unknown, limit: number): value is number {
  return typeof value === 'number' && Number.isFinite(value) && Math.abs(value) <= limit;
}

function parsePoint(entry: unknown): MapPoint[] {
  if (!Array.isArray(entry)) {
    return [];
  }
  const [lat, lng, title, description = ''] = entry as unknown[];
  if (!isCoordinate(lat, MAX_LATITUDE) || !isCoordinate(lng, MAX_LONGITUDE)) {
    return [];
  }
  if (typeof title !== 'string' || typeof description !== 'string') {
    return [];
  }
  return [
    createPoint({
      description: description.slice(0, DESCRIPTION_MAX_LENGTH),
      lat,
      lng,
      title: title.slice(0, TITLE_MAX_LENGTH),
    }),
  ];
}

/** Turns untrusted data (from a URL or storage) into points, dropping anything malformed. */
function parsePoints(data: unknown): MapPoint[] {
  if (typeof data !== 'object' || data === null) {
    return [];
  }
  const { version, points } = data as Partial<SerializedMap>;
  if (version !== FORMAT_VERSION || !Array.isArray(points)) {
    return [];
  }
  return points.slice(0, MAX_POINTS).flatMap((entry: unknown) => parsePoint(entry));
}

function serializePoints(points: readonly MapPoint[]): SerializedMap {
  return {
    points: points.map(({ lat, lng, title, description }): SerializedPoint => {
      const coordinates = [roundCoordinate(lat), roundCoordinate(lng)] as const;
      const text = description.trim();
      if (text) {
        return [...coordinates, title.trim(), text];
      }
      return [...coordinates, title.trim()];
    }),
    version: FORMAT_VERSION,
  };
}

export type { MapPoint, SerializedMap };
export {
  DEFAULT_CENTER,
  DEFAULT_ZOOM,
  DESCRIPTION_MAX_LENGTH,
  MAX_POINTS,
  TITLE_MAX_LENGTH,
  createPoint,
  parsePoints,
  roundCoordinate,
  serializePoints,
};
