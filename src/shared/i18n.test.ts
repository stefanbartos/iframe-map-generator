import { describe, expect, test } from 'bun:test';
import { DEFAULT_LANGUAGE, LANGUAGES, STRINGS, isLanguage, resolveLanguage } from './i18n';
import type { Language } from './i18n';

describe('resolveLanguage', () => {
  test.each<[(string | null | undefined)[], Language]>([
    [['cs'], 'cs'],
    [['sk'], 'sk'],
    [['en'], 'en'],
    [['cs-CZ'], 'cs'],
    [['SK_sk'], 'sk'],
    [[' en-GB '], 'en'],
    [['de-DE', 'sk-SK', 'cs'], 'sk'],
    [[null, 'cs-CZ', 'en'], 'cs'],
    [[undefined, 'fr'], DEFAULT_LANGUAGE],
    [['xx', ''], DEFAULT_LANGUAGE],
    [[], DEFAULT_LANGUAGE],
  ])('resolveLanguage(%p) is %p', (candidates, expected) => {
    expect(resolveLanguage(candidates)).toBe(expected);
  });

  test('an explicit choice wins over the browser languages', () => {
    expect(resolveLanguage(['sk', 'cs-CZ', 'en'])).toBe('sk');
  });

  test('an unsupported choice falls back to the browser languages', () => {
    expect(resolveLanguage(['de', 'cs-CZ', 'en'])).toBe('cs');
  });
});

describe('isLanguage', () => {
  test('accepts only supported language codes', () => {
    expect(isLanguage('cs')).toBe(true);
    expect(isLanguage('cs-CZ')).toBe(false);
    expect(isLanguage('de')).toBe(false);
  });
});

describe('STRINGS', () => {
  test.each(LANGUAGES.map((language) => [language]))('%s has every string', (language) => {
    const strings = STRINGS[language];
    for (const value of [
      strings.closePopup,
      strings.damagedLink,
      strings.mapTitle,
      strings.zoomIn,
      strings.zoomOut,
    ]) {
      expect(value.trim()).not.toBe('');
    }
    expect(strings.attribution('<a>OSM</a>')).toContain('<a>OSM</a>');
    expect(strings.attribution('<a>OSM</a>')).toStartWith('&copy; ');
  });
});
