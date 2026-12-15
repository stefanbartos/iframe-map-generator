import { LocateFixed, Trash2 } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { DESCRIPTION_MAX_LENGTH, TITLE_MAX_LENGTH } from '../shared/points';
import type { MapPoint } from '../shared/points';

type PointText = Partial<Pick<MapPoint, 'title' | 'description'>>;

interface Handlers {
  onChange: (id: string, changes: PointText) => void;
  onDelete: (id: string) => void;
  onSelect: (id: string) => void;
  onShow: (id: string) => void;
}

interface PointCardProps extends Handlers {
  point: MapPoint;
  index: number;
  selected: boolean;
  /** The point was just added on the map, so its title field takes focus. */
  isNew: boolean;
}

function PointCard({
  point,
  index,
  selected,
  isNew,
  onChange,
  onDelete,
  onSelect,
  onShow,
}: PointCardProps): React.JSX.Element {
  const cardRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (selected) {
      cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [selected]);

  useEffect(() => {
    if (isNew) {
      titleRef.current?.focus({ preventScroll: true });
    }
  }, [isNew]);

  const titleId = `title-${point.id}`;
  const descriptionId = `description-${point.id}`;
  const missingTitle = point.title.trim() === '';

  return (
    <Card
      ref={cardRef}
      className={cn('gap-3 py-4 transition-shadow', selected && 'ring-2 ring-blue-600')}
      onFocus={() => {
        onSelect(point.id);
      }}
    >
      <CardContent className="grid gap-3 px-4">
        <div className="flex items-center gap-2">
          <span
            className="grid size-6 shrink-0 place-items-center rounded-full bg-blue-600 text-xs font-semibold text-white"
            aria-hidden="true"
          >
            {index + 1}
          </span>
          <span className="text-muted-foreground grow font-mono text-xs tabular-nums">
            {point.lat.toFixed(5)}, {point.lng.toFixed(5)}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8"
            aria-label={`Show point ${index + 1} on the map`}
            onClick={() => {
              onShow(point.id);
            }}
          >
            <LocateFixed />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="text-destructive hover:text-destructive size-8"
            aria-label={`Delete point ${index + 1}`}
            onClick={() => {
              onDelete(point.id);
            }}
          >
            <Trash2 />
          </Button>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor={titleId}>Title</Label>
          <Input
            ref={titleRef}
            id={titleId}
            value={point.title}
            maxLength={TITLE_MAX_LENGTH}
            placeholder="e.g. Main office"
            required
            aria-invalid={missingTitle && !isNew ? true : undefined}
            onChange={(event) => {
              onChange(point.id, { title: event.target.value });
            }}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor={descriptionId}>
            Description <span className="text-muted-foreground font-normal">(optional)</span>
          </Label>
          <Textarea
            id={descriptionId}
            value={point.description}
            maxLength={DESCRIPTION_MAX_LENGTH}
            placeholder="A short description shown in the popup"
            className="max-h-40"
            onChange={(event) => {
              onChange(point.id, { description: event.target.value });
            }}
          />
        </div>
      </CardContent>
    </Card>
  );
}

interface PointListProps extends Handlers {
  points: readonly MapPoint[];
  selectedId: string | null;
  newPointId: string | null;
}

function PointList({
  points,
  selectedId,
  newPointId,
  ...handlers
}: PointListProps): React.JSX.Element {
  if (points.length === 0) {
    return (
      <p className="text-muted-foreground rounded-lg border border-dashed p-6 text-center text-sm">
        Click anywhere on the map to add your first point.
      </p>
    );
  }

  return (
    <ol className="grid gap-3" aria-label="Points">
      {points.map((point, index) => (
        <li key={point.id}>
          <PointCard
            point={point}
            index={index}
            selected={point.id === selectedId}
            isNew={point.id === newPointId}
            {...handlers}
          />
        </li>
      ))}
    </ol>
  );
}

export { PointList };
