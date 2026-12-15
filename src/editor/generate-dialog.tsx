import { Copy, ExternalLink, TriangleAlert } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { STRINGS, resolveLanguage } from '../shared/i18n';
import type { MapPoint } from '../shared/points';
import { encodePoints } from '../shared/share';
import {
  DEFAULT_HEIGHT,
  LARGE_CODE_BYTES,
  buildEmbedCode,
  buildEmbedUrl,
  formatSize,
} from './embed-code';
import { EmbedOptions } from './embed-options';

interface GenerateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  points: readonly MapPoint[];
}

function GenerateDialog({ open, onOpenChange, points }: GenerateDialogProps): React.JSX.Element {
  const [fragment, setFragment] = useState<string | null>(null);
  const [height, setHeight] = useState(DEFAULT_HEIGHT);
  // Defaults to the author's browser language; viewers then see the language chosen here.
  const [language, setLanguage] = useState(() => resolveLanguage(navigator.languages));
  const codeId = useId();

  // The dialog is modal, so the points cannot change while it is open.
  useEffect(() => {
    let current = true;
    const generate = async (): Promise<void> => {
      setFragment(null);
      const encoded = await encodePoints(points);
      if (current) {
        setFragment(encoded);
      }
    };
    if (open) {
      void generate();
    }
    return (): void => {
      current = false;
    };
  }, [open, points]);

  const embedUrl = fragment === null ? null : buildEmbedUrl(fragment, language);
  const code =
    embedUrl === null
      ? ''
      : buildEmbedCode({ height, src: embedUrl, title: STRINGS[language].mapTitle });
  const codeBytes = new TextEncoder().encode(code).length;

  async function copyCode(): Promise<void> {
    try {
      await navigator.clipboard.writeText(code);
      toast.success('Embed code copied');
    } catch {
      toast.error('Copy failed. Select the code and copy it manually.');
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Your map is ready</DialogTitle>
          <DialogDescription>
            Paste the embed code into any web page. This is exactly how it will look.
          </DialogDescription>
        </DialogHeader>

        {embedUrl === null ? (
          <p className="text-muted-foreground py-10 text-center text-sm">Generating…</p>
        ) : (
          <div className="grid gap-4">
            <iframe
              src={embedUrl}
              title="Map preview"
              className="w-full rounded-md border"
              style={{ height: Math.min(height, 420) }}
            />

            <EmbedOptions
              height={height}
              language={language}
              onHeightChange={setHeight}
              onLanguageChange={setLanguage}
            />

            <div className="grid gap-1.5">
              <div className="flex items-baseline justify-between">
                <Label htmlFor={codeId}>Embed code</Label>
                <span className="text-muted-foreground text-xs tabular-nums">
                  {formatSize(codeBytes)}
                </span>
              </div>
              <Textarea
                id={codeId}
                readOnly
                value={code}
                className="max-h-32 font-mono text-xs break-all"
                onFocus={(event) => {
                  event.target.select();
                }}
              />
              {codeBytes > LARGE_CODE_BYTES ? (
                <p className="flex items-start gap-2 text-sm text-amber-700">
                  <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  This code is long. Some website editors cut or reject very long code; shorter
                  descriptions or fewer points make it smaller.
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                onClick={() => {
                  void copyCode();
                }}
              >
                <Copy aria-hidden="true" />
                Copy code
              </Button>
              <Button type="button" variant="outline" asChild>
                <a href={embedUrl} target="_blank" rel="noopener">
                  <ExternalLink aria-hidden="true" />
                  Open in new tab
                </a>
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export { GenerateDialog };
