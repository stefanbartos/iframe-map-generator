import type { Marker as LeafletMarker } from 'leaflet';
import { useEffect, useRef } from 'react';
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { DEFAULT_CENTER, DEFAULT_ZOOM } from '../shared/points';
import type { MapPoint } from '../shared/points';
import {
  TILE_ATTRIBUTION,
  TILE_MAX_ZOOM,
  TILE_URL,
  activePinIcon,
  fitToPoints,
  pinIcon,
} from '../shared/pin';

/** A request to show a point; a new object each time so repeated requests still run. */
interface FocusRequest {
  id: string;
}

interface EditorMapProps {
  points: readonly MapPoint[];
  selectedId: string | null;
  focus: FocusRequest | null;
  /** Changes whenever a whole new map is loaded, to fit the view to it. */
  loadKey: number;
  onAdd: (lat: number, lng: number) => void;
  onMove: (id: string, lat: number, lng: number) => void;
  onSelect: (id: string) => void;
}

function ClickToAdd({ onAdd }: Pick<EditorMapProps, 'onAdd'>): null {
  useMapEvents({
    click: (event) => {
      onAdd(event.latlng.lat, event.latlng.lng);
    },
  });
  return null;
}

function FitOnLoad({ points, loadKey }: Pick<EditorMapProps, 'points' | 'loadKey'>): null {
  const map = useMap();
  useEffect(() => {
    fitToPoints(map, points, { center: DEFAULT_CENTER, zoom: DEFAULT_ZOOM });
    // Fit only when a map is loaded, not on every edit.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [map, loadKey]);
  return null;
}

function FocusPoint({
  focus,
  markers,
}: {
  focus: FocusRequest | null;
  markers: Map<string, LeafletMarker>;
}): null {
  const map = useMap();
  useEffect(() => {
    const marker = focus ? markers.get(focus.id) : undefined;
    if (!marker) {
      return;
    }
    map.flyTo(marker.getLatLng(), Math.max(map.getZoom(), 12), { duration: 0.6 });
    marker.openPopup();
  }, [map, focus, markers]);
  return null;
}

function EditorMap({
  points,
  selectedId,
  focus,
  loadKey,
  onAdd,
  onMove,
  onSelect,
}: EditorMapProps): React.JSX.Element {
  const markers = useRef(new Map<string, LeafletMarker>()).current;

  return (
    <MapContainer className="size-full" center={DEFAULT_CENTER} zoom={DEFAULT_ZOOM}>
      <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} maxZoom={TILE_MAX_ZOOM} />
      <FitOnLoad points={points} loadKey={loadKey} />
      <ClickToAdd onAdd={onAdd} />
      <FocusPoint focus={focus} markers={markers} />
      {points.map((point) => {
        const selected = point.id === selectedId;
        return (
          <Marker
            key={point.id}
            ref={(marker) => {
              if (marker) {
                markers.set(point.id, marker);
              } else {
                markers.delete(point.id);
              }
            }}
            position={[point.lat, point.lng]}
            icon={selected ? activePinIcon : pinIcon}
            zIndexOffset={selected ? 1000 : 0}
            title={point.title}
            alt={point.title || 'Untitled point'}
            draggable
            eventHandlers={{
              click: () => {
                onSelect(point.id);
              },
              dragend: () => {
                const latLng = markers.get(point.id)?.getLatLng();
                if (latLng) {
                  onMove(point.id, latLng.lat, latLng.lng);
                }
              },
            }}
          >
            <Popup>
              {/* React escapes the text, so user input cannot inject markup. */}
              <div className="point-popup">
                <strong>{point.title || 'Untitled point'}</strong>
                {point.description ? <p>{point.description}</p> : null}
              </div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}

export type { FocusRequest };
export { EditorMap };
