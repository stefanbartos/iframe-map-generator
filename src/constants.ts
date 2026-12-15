import path from 'node:path';

export const OUTPUT_FOLDER = 'dist';
export const OUTPUT_FILENAME = 'iframe.html';
export const OUTPUT_FILENAME_PATH = path.join(OUTPUT_FOLDER, 'iframe.html');

export const CZ_GEO_CENTER: [number, number] = [49.741974, 15.337749];

// Leaflet is loaded from the CDN inside the iframe. When bumping the version,
// update both SRI hashes: openssl dgst -sha256 -binary <file> | openssl base64 -A
export const LEAFLET_VERSION = '1.9.4';
export const LEAFLET_CDN_BASE = `https://unpkg.com/leaflet@${LEAFLET_VERSION}/dist`;
export const LEAFLET_CSS = {
  url: `${LEAFLET_CDN_BASE}/leaflet.css`,
  integrity: 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=',
};
export const LEAFLET_JS = {
  url: `${LEAFLET_CDN_BASE}/leaflet.js`,
  integrity: 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=',
};
