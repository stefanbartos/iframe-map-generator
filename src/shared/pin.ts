import leaflet from 'leaflet';
import type { DivIcon, LatLngTuple, Map as LeafletMap } from 'leaflet';
import { DEFAULT_LANGUAGE, STRINGS } from './i18n';
import type { EmbedStrings } from './i18n';

/**
 * Marker pin drawn as inline SVG, so no image assets have to survive bundling.
 * Its color comes from CSS (`.map-pin`, `.map-pin--active` in pin.css).
 */
const PIN_SVG =
  '<svg viewBox="0 0 24 36" aria-hidden="true"><path d="M12 0C5.4 0 0 5.4 0 12c0 9 12 24 12 24s12-15 12-24C24 5.4 18.6 0 12 0z"/><circle cx="12" cy="12" r="4.5" fill="#fff"/></svg>';

const PIN_WIDTH = 28;
const PIN_HEIGHT = 42;
const POPUP_OFFSET = -38;
const FIT_MAX_ZOOM = 14;
const FIT_PADDING = 40;

function createPin(className: string): DivIcon {
  return leaflet.divIcon({
    className,
    html: PIN_SVG,
    iconAnchor: [PIN_WIDTH / 2, PIN_HEIGHT],
    iconSize: [PIN_WIDTH, PIN_HEIGHT],
    popupAnchor: [0, POPUP_OFFSET],
  });
}

const pinIcon = createPin('map-pin');
const activePinIcon = createPin('map-pin map-pin--active');

const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const OSM_LINK = '<a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

/** The OpenStreetMap credit, translated; OSM's attribution guidelines allow that. */
function tileAttribution(strings: EmbedStrings): string {
  return strings.attribution(OSM_LINK);
}

/** The editor's credit, in English like the rest of the editor. */
const TILE_ATTRIBUTION = tileAttribution(STRINGS[DEFAULT_LANGUAGE]);
const TILE_MAX_ZOOM = 19;

/** Fits the view to the points, or shows the default view when there are none. */
function fitToPoints(
  map: LeafletMap,
  points: readonly { lat: number; lng: number }[],
  fallback: { center: LatLngTuple; zoom: number },
): void {
  if (points.length === 0) {
    map.setView(fallback.center, fallback.zoom);
    return;
  }
  const bounds = leaflet.latLngBounds(points.map(({ lat, lng }): LatLngTuple => [lat, lng]));
  map.fitBounds(bounds, { maxZoom: FIT_MAX_ZOOM, padding: [FIT_PADDING, FIT_PADDING] });
}

export {
  TILE_ATTRIBUTION,
  TILE_MAX_ZOOM,
  TILE_URL,
  activePinIcon,
  fitToPoints,
  pinIcon,
  tileAttribution,
};
