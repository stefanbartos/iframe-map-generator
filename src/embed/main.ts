/**
 * The page inside the iframe: plain Leaflet, no React. Reads the points from the
 * URL fragment and shows them on the map.
 */
import leaflet from 'leaflet';
import { DEFAULT_CENTER, DEFAULT_ZOOM } from '../shared/points';
import type { MapPoint } from '../shared/points';
import { LANGUAGE_PARAM, STRINGS, resolveLanguage } from '../shared/i18n';
import { TILE_MAX_ZOOM, TILE_URL, fitToPoints, pinIcon, tileAttribution } from '../shared/pin';
import { decodePoints } from '../shared/share';

/** Popup body built with textContent, so user text can never inject markup. */
function createPopup(point: MapPoint): HTMLElement {
  const popup = document.createElement('div');
  popup.className = 'point-popup';
  const title = document.createElement('strong');
  title.textContent = point.title;
  popup.append(title);
  if (point.description) {
    const description = document.createElement('p');
    description.textContent = point.description;
    popup.append(description);
  }
  return popup;
}

function showMessage(container: HTMLElement, text: string): void {
  const message = document.createElement('p');
  message.className = 'embed-message';
  message.textContent = text;
  container.replaceWith(message);
}

// The author's choice from the editor, then the viewer's browser languages.
const language = resolveLanguage([
  new URLSearchParams(location.search).get(LANGUAGE_PARAM),
  ...navigator.languages,
]);
const strings = STRINGS[language];
document.documentElement.lang = language;
document.title = strings.mapTitle;

const container = document.querySelector<HTMLElement>('#map');
const points = await decodePoints(location.hash);

if (!container) {
  throw new Error('Missing #map element');
} else if (points === null) {
  showMessage(container, strings.damagedLink);
} else {
  const map = new leaflet.Map(container, { zoomControl: false });
  leaflet.control.zoom({ zoomInTitle: strings.zoomIn, zoomOutTitle: strings.zoomOut }).addTo(map);
  leaflet
    .tileLayer(TILE_URL, { attribution: tileAttribution(strings), maxZoom: TILE_MAX_ZOOM })
    .addTo(map);
  // Leaflet hard-codes the English label of the popup's close button.
  map.on('popupopen', (event) => {
    event.popup
      .getElement()
      ?.querySelector('.leaflet-popup-close-button')
      ?.setAttribute('aria-label', strings.closePopup);
  });
  const markers = leaflet.layerGroup().addTo(map);
  const render = (current: readonly MapPoint[]): void => {
    markers.clearLayers();
    for (const point of current) {
      leaflet
        .marker([point.lat, point.lng], { alt: point.title, icon: pinIcon, title: point.title })
        .bindPopup(createPopup(point))
        .addTo(markers);
    }
    fitToPoints(map, current, { center: DEFAULT_CENTER, zoom: DEFAULT_ZOOM });
  };
  render(points);

  // The editor's live preview swaps the fragment in place instead of reloading.
  const rerender = async (): Promise<void> => {
    const next = await decodePoints(location.hash);
    if (next) {
      render(next);
    }
  };
  globalThis.addEventListener('hashchange', () => {
    void rerender();
  });
}
