const DEFAULT_HEIGHT = 450;
const MIN_HEIGHT = 150;
const MAX_HEIGHT = 2000;

/** Above this size some website editors may cut or reject the embed code. */
const KILOBYTE = 1024;
const LARGE_CODE_BYTES = 32 * KILOBYTE;

const escapeAttribute = (value: string): string =>
  value.replaceAll('&', '&amp;').replaceAll('"', '&quot;');

/** The embed page sits next to the editor: `…/embed.html#m=…`. */
function buildEmbedUrl(fragment: string): string {
  const url = new URL('embed.html', location.href);
  url.hash = fragment;
  return url.href;
}

function buildEmbedCode(src: string, height: number): string {
  return `<iframe src="${escapeAttribute(src)}" title="Map" width="100%" height="${String(height)}" style="border:0" loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
}

function formatSize(bytes: number): string {
  if (bytes < KILOBYTE) {
    return `${String(bytes)} B`;
  }
  return `${(bytes / KILOBYTE).toFixed(1)} KB`;
}

/** Keeps a typed height within the allowed range, in whole pixels. */
function clampHeight(value: number): number {
  const rounded = Math.round(value);
  return Math.min(MAX_HEIGHT, Math.max(MIN_HEIGHT, rounded));
}

export {
  DEFAULT_HEIGHT,
  LARGE_CODE_BYTES,
  MAX_HEIGHT,
  MIN_HEIGHT,
  buildEmbedCode,
  buildEmbedUrl,
  clampHeight,
  formatSize,
};
