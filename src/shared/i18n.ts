/**
 * Languages of the embed page. The editor stores the author's choice in the embed
 * link as `?lang=…`; links without it follow the viewer's browser language.
 */
const LANGUAGES = ['en', 'cs', 'sk'] as const;

type Language = (typeof LANGUAGES)[number];

const DEFAULT_LANGUAGE: Language = 'en';
const LANGUAGE_PARAM = 'lang';

/** Each language named in itself, for the language picker. */
const LANGUAGE_NAMES: Readonly<Record<Language, string>> = {
  cs: 'Čeština',
  en: 'English',
  sk: 'Slovenčina',
};

interface EmbedStrings {
  /** Tile credit; `osm` is the OpenStreetMap link. */
  attribution: (osm: string) => string;
  closePopup: string;
  damagedLink: string;
  mapTitle: string;
  zoomIn: string;
  zoomOut: string;
}

const STRINGS: Readonly<Record<Language, EmbedStrings>> = {
  cs: {
    attribution: (osm: string): string => `&copy; přispěvatelé ${osm}`,
    closePopup: 'Zavřít',
    damagedLink: 'Odkaz na mapu chybí nebo je poškozený.',
    mapTitle: 'Mapa',
    zoomIn: 'Přiblížit',
    zoomOut: 'Oddálit',
  },
  en: {
    attribution: (osm: string): string => `&copy; ${osm} contributors`,
    closePopup: 'Close popup',
    damagedLink: 'This map link is missing or damaged.',
    mapTitle: 'Map',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
  },
  sk: {
    attribution: (osm: string): string => `&copy; prispievatelia ${osm}`,
    closePopup: 'Zavrieť',
    damagedLink: 'Odkaz na mapu chýba alebo je poškodený.',
    mapTitle: 'Mapa',
    zoomIn: 'Priblížiť',
    zoomOut: 'Oddialiť',
  },
};

function isLanguage(value: string): value is Language {
  return (LANGUAGES as readonly string[]).includes(value);
}

/**
 * The first supported language among the candidates, most preferred first, such as
 * a `?lang` value followed by `navigator.languages`. Region subtags are ignored
 * (`cs-CZ` is `cs`); anything unsupported or missing is skipped.
 */
function resolveLanguage(candidates: readonly (string | null | undefined)[]): Language {
  for (const candidate of candidates) {
    const primary = candidate?.trim().toLowerCase().split(/[-_]/u)[0] ?? '';
    if (isLanguage(primary)) {
      return primary;
    }
  }
  return DEFAULT_LANGUAGE;
}

export type { EmbedStrings, Language };
export {
  DEFAULT_LANGUAGE,
  LANGUAGES,
  LANGUAGE_NAMES,
  LANGUAGE_PARAM,
  STRINGS,
  isLanguage,
  resolveLanguage,
};
