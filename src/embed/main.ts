/**
 * The page inside the iframe: plain Leaflet, no React. Reads the points from the
 * URL fragment and shows them on the map.
 */
import leaflet from 'leaflet';
import { DEFAULT_CENTER, DEFAULT_ZOOM } from '../shared/points';
import type { MapPoint } from '../shared/points';
import { TILE_ATTRIBUTION, TILE_MAX_ZOOM, TILE_URL, fitToPoints, pinIcon } from '../shared/pin';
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

const container = document.querySelector<HTMLElement>('#map');
const points = await decodePoints(location.hash);

if (!container) {
  throw new Error('Missing #map element');
} else if (points === null) {
  showMessage(container, 'This map link is missing or damaged.');
} else {
  const map = new leaflet.Map(container);
  leaflet.tileLayer(TILE_URL, { attribution: TILE_ATTRIBUTION, maxZoom: TILE_MAX_ZOOM }).addTo(map);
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
