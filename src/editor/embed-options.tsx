import { useId } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { LANGUAGES, LANGUAGE_NAMES, isLanguage } from '../shared/i18n';
import type { Language } from '../shared/i18n';
import { MAX_HEIGHT, MIN_HEIGHT, clampHeight } from './embed-code';

interface EmbedOptionsProps {
  height: number;
  language: Language;
  onHeightChange: (height: number) => void;
  onLanguageChange: (language: Language) => void;
}

/** The embed's height and the language of its controls and messages. */
function EmbedOptions({
  height,
  language,
  onHeightChange,
  onLanguageChange,
}: EmbedOptionsProps): React.JSX.Element {
  const heightId = useId();
  const languageId = useId();

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="grid gap-1.5">
        <Label htmlFor={heightId}>Height (px)</Label>
        <Input
          id={heightId}
          type="number"
          min={MIN_HEIGHT}
          max={MAX_HEIGHT}
          step={10}
          className="w-28"
          value={height}
          onChange={(event) => {
            const value = event.target.valueAsNumber;
            if (Number.isFinite(value)) {
              onHeightChange(clampHeight(value));
            }
          }}
        />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor={languageId}>Map language</Label>
        <Select
          value={language}
          onValueChange={(value) => {
            if (isLanguage(value)) {
              onLanguageChange(value);
            }
          }}
        >
          <SelectTrigger id={languageId} className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {LANGUAGES.map((code) => (
              <SelectItem key={code} value={code} lang={code}>
                {LANGUAGE_NAMES[code]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <p className="text-muted-foreground pb-2 text-sm">
        Width fills the page. The preview is capped at 420 px.
      </p>
    </div>
  );
}

export { EmbedOptions };
