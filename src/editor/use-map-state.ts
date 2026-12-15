import { useEffect, useState } from 'react';
import { parsePoints, serializePoints } from '../shared/points';
import type { MapPoint } from '../shared/points';
import { decodePoints } from '../shared/share';

const STORAGE_KEY = 'iframe-map-generator:points';

function loadFromStorage(): MapPoint[] {
  try {
    return parsePoints(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null'));
  } catch {
    return [];
  }
}

type Update = (points: MapPoint[]) => MapPoint[];

/**
 * The editor's points: `null` while loading. Opening the editor with a map link
 * (`/#m=…`) loads that map; otherwise the last session comes from localStorage.
 * Every change is saved back to localStorage.
 */
function useMapState(): {
  points: MapPoint[] | null;
  updatePoints: (update: Update) => void;
} {
  const [points, setPoints] = useState<MapPoint[] | null>(null);

  useEffect(() => {
    let current = true;
    const load = async (): Promise<void> => {
      const fromUrl = await decodePoints(location.hash);
      if (!current) {
        return;
      }
      // Drop the fragment so a refresh shows the saved edits, not the original link.
      if (location.hash) {
        history.replaceState(null, '', location.pathname + location.search);
      }
      setPoints(fromUrl ?? loadFromStorage());
    };
    void load();
    return (): void => {
      current = false;
    };
  }, []);

  useEffect(() => {
    if (!points) {
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(serializePoints(points)));
    } catch {
      // Storage can be full or disabled; the editor still works for this session.
    }
  }, [points]);

  const updatePoints = (update: Update): void => {
    setPoints((previous) => (previous ? update(previous) : previous));
  };

  return { points, updatePoints };
}

export { useMapState };
