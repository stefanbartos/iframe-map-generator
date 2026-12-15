import { CZ_GEO_CENTER, LEAFLET_CSS, LEAFLET_JS } from './constants.js';
import { escapeHtml, serializeForScript } from './escape.js';

export type LatLng = [number, number];

export interface Marker {
  position: LatLng;
  message?: string;
}

export interface IframeOptions {
  markers?: Marker[];
  center?: LatLng;
  zoom?: number;
}

/** HTML document rendered inside the iframe. All config data is passed as serialized JSON. */
export function createMapDocument({
  markers = [],
  center = CZ_GEO_CENTER,
  zoom = 6,
}: IframeOptions) {
  const data = serializeForScript({
    center,
    zoom,
    markers: markers.map(({ position, message }) => ({ position, message })),
  });

  return `<!DOCTYPE html>
<html>
  <head>
    <link rel='stylesheet' href='${LEAFLET_CSS.url}' integrity='${LEAFLET_CSS.integrity}' crossorigin='' />
    <script src='${LEAFLET_JS.url}' integrity='${LEAFLET_JS.integrity}' crossorigin=''></script>
    <style>
      #map { height: 100vh; width: 100%; }
    </style>
  </head>
  <body>
    <div id='map'></div>
    <script>
      var data = ${data};
      var map = L.map('map').setView(data.center, data.zoom);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(map);
      data.markers.forEach(function (m) {
        var marker = L.marker(m.position).addTo(map);
        if (m.message) {
          // Popup content is plain text, never parsed as HTML.
          var popup = document.createElement('div');
          popup.textContent = m.message;
          marker.bindPopup(popup);
        }
      });
    </script>
  </body>
</html>`;
}

/** Embeddable <iframe>; the map document is HTML-escaped into the srcdoc attribute. */
export function createIframe(options: IframeOptions) {
  return `<iframe srcdoc="${escapeHtml(createMapDocument(options))}" width="100%" height="500" frameborder="0"></iframe>
`;
}
