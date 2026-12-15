import { FolderOpen, MapPinned } from 'lucide-react';
import { useState } from 'react';
import { version } from '../../package.json';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Toaster } from '@/components/ui/sonner';
import { MAX_POINTS, createPoint, roundCoordinate } from '../shared/points';
import type { MapPoint } from '../shared/points';
import { EditorMap } from './editor-map';
import type { FocusRequest } from './editor-map';
import { GenerateDialog } from './generate-dialog';
import { OpenMapDialog } from './open-map-dialog';
import { PointList } from './point-list';
import { useMapState } from './use-map-state';

function generateBlocker(points: readonly MapPoint[]): string | null {
  if (points.length === 0) {
    return 'Add at least one point to generate the map.';
  }
  const untitled = points.filter((point) => point.title.trim() === '').length;
  if (untitled === 1) {
    return 'One point still needs a title.';
  }
  if (untitled > 1) {
    return `${String(untitled)} points still need a title.`;
  }
  return null;
}

function App(): React.JSX.Element {
  const { points, updatePoints } = useMapState();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [newPointId, setNewPointId] = useState<string | null>(null);
  const [focus, setFocus] = useState<FocusRequest | null>(null);
  const [loadKey, setLoadKey] = useState(0);
  const [generateOpen, setGenerateOpen] = useState(false);
  const [openMapOpen, setOpenMapOpen] = useState(false);

  if (points === null) {
    return <div className="h-dvh" />;
  }

  const blocker = generateBlocker(points);
  const addPoint = (lat: number, lng: number): void => {
    if (points.length >= MAX_POINTS) {
      return;
    }
    const point = createPoint({ lat, lng });
    updatePoints((current) => [...current, point]);
    setSelectedId(point.id);
    setNewPointId(point.id);
  };
  const loadMap = (loaded: MapPoint[]): void => {
    updatePoints(() => loaded);
    setSelectedId(null);
    setNewPointId(null);
    setLoadKey((key) => key + 1);
  };

  return (
    <div className="flex h-dvh flex-col-reverse md:flex-row">
      <aside className="bg-muted/40 flex h-1/2 min-h-0 flex-col border-t md:h-full md:w-96 md:border-t-0 md:border-r">
        <header className="flex items-start gap-3 border-b p-4">
          <MapPinned className="mt-0.5 size-6 shrink-0 text-blue-600" aria-hidden="true" />
          <div className="grow">
            <h1 className="font-semibold">Map embed generator</h1>
            <p className="text-muted-foreground text-sm">
              Click the map to add points, then generate the embed code.
            </p>
            <p className="text-muted-foreground mt-1 text-xs">v{version}</p>
          </div>
        </header>

        <ScrollArea className="min-h-0 flex-1">
          <div className="p-4">
            <PointList
              points={points}
              selectedId={selectedId}
              newPointId={newPointId}
              onSelect={setSelectedId}
              onShow={(id) => {
                setSelectedId(id);
                setFocus({ id });
              }}
              onChange={(id, changes) => {
                updatePoints((current) =>
                  current.map((point) => (point.id === id ? { ...point, ...changes } : point)),
                );
              }}
              onDelete={(id) => {
                updatePoints((current) => current.filter((point) => point.id !== id));
                if (selectedId === id) {
                  setSelectedId(null);
                }
              }}
            />
          </div>
        </ScrollArea>

        <footer className="grid gap-2 border-t p-4">
          <Button
            type="button"
            size="lg"
            disabled={blocker !== null}
            aria-describedby={blocker === null ? undefined : 'generate-blocker'}
            onClick={() => {
              setGenerateOpen(true);
            }}
          >
            Generate
          </Button>
          {blocker === null ? null : (
            <p id="generate-blocker" className="text-muted-foreground text-center text-sm">
              {blocker}
            </p>
          )}
          <div className="flex justify-between">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setOpenMapOpen(true);
              }}
            >
              <FolderOpen aria-hidden="true" />
              Edit existing map
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={points.length === 0}
              onClick={() => {
                // oxlint-disable-next-line no-alert -- a native confirm is enough for one destructive action
                if (globalThis.confirm('Remove all points?')) {
                  loadMap([]);
                }
              }}
            >
              Clear all
            </Button>
          </div>
        </footer>
      </aside>

      <main className="relative min-h-0 flex-1">
        <EditorMap
          points={points}
          selectedId={selectedId}
          focus={focus}
          loadKey={loadKey}
          onAdd={addPoint}
          onSelect={setSelectedId}
          onMove={(id, lat, lng) => {
            updatePoints((current) =>
              current.map((point) =>
                point.id === id
                  ? { ...point, lat: roundCoordinate(lat), lng: roundCoordinate(lng) }
                  : point,
              ),
            );
          }}
        />
      </main>

      <GenerateDialog open={generateOpen} onOpenChange={setGenerateOpen} points={points} />
      <OpenMapDialog open={openMapOpen} onOpenChange={setOpenMapOpen} onLoad={loadMap} />
      <Toaster position="bottom-center" />
    </div>
  );
}

export { App };
