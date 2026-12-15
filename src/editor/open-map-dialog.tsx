import { useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { MapPoint } from '../shared/points';
import { decodePoints } from '../shared/share';

interface OpenMapDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onLoad: (points: MapPoint[]) => void;
}

/** Re-editing: paste a generated link or embed code to load its points. */
function OpenMapDialog({ open, onOpenChange, onLoad }: OpenMapDialogProps): React.JSX.Element {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const inputId = useId();
  const errorId = useId();

  async function load(): Promise<void> {
    const points = await decodePoints(text);
    if (points === null) {
      setError('No map found. Paste the whole link or embed code.');
      return;
    }
    onLoad(points);
    setText('');
    setError('');
    onOpenChange(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          setError('');
        }
        onOpenChange(next);
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            void load();
          }}
        >
          <DialogHeader>
            <DialogTitle>Edit an existing map</DialogTitle>
            <DialogDescription>
              Paste a map link or embed code made with this tool. Its points replace the ones you
              have now.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-1.5">
            <Label htmlFor={inputId}>Link or embed code</Label>
            <Textarea
              id={inputId}
              value={text}
              required
              className="max-h-40 font-mono text-xs break-all"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
              onChange={(event) => {
                setText(event.target.value);
              }}
            />
            {error ? (
              <p id={errorId} className="text-destructive text-sm" role="alert">
                {error}
              </p>
            ) : null}
          </div>
          <DialogFooter>
            <Button type="submit">Load map</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export { OpenMapDialog };
