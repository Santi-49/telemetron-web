// MapWithStyles.tsx

import React from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  LayersControl,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "./Map.css";

import L from "leaflet";
import iconUrl from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";

let DefaultIcon = L.icon({
  iconUrl,
  shadowUrl: iconShadow,
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

const { BaseLayer } = LayersControl;

// Map Click Handler Component
function MapClickHandler({ onMapClick, isClickMode }) {
  const map = useMapEvents({
    click: (e) => {
      if (isClickMode && onMapClick) {
        onMapClick(e.latlng);
      }
      // Prevent the map from scrolling the page when clicked
      e.originalEvent.preventDefault();
    },
    mousedown: (e) => {
      // Prevent the map from receiving focus which can cause scrolling
      e.originalEvent.preventDefault();
    },
  });
  return null;
}

export default function Map({
  center,
  polylines,
  waypoints,
  zoom = 16,
  onMapClick,
  isClickMode = false,
}) {
  const lineOptions = { color: "red" };

  return (
    <div className={`map ${isClickMode ? "map-click-mode" : ""}`}>
      <MapContainer
        className="map"
        center={center}
        zoom={zoom}
        maxZoom={18.4}
        style={{ height: "100%", width: "100%" }}
        scrollWheelZoom={true}
        keyboard={false}
        attributionControl={false}
      >
        <MapClickHandler onMapClick={onMapClick} isClickMode={isClickMode} />
        <LayersControl position="topright">
          {/* OpenStreetMap Standard */}
          <BaseLayer checked name="OpenStreetMap Standard">
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
          </BaseLayer>

          {/* Voyager (default simple map) */}
          <BaseLayer name="Voyager (Light)">
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>'
            />
          </BaseLayer>

          {/* Dark Mode */}
          <BaseLayer name="Dark Mode">
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>'
            />
          </BaseLayer>

          {/* Satellite */}
          <BaseLayer name="Satellite">
            <TileLayer
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              attribution='Tiles &copy; <a href="https://www.esri.com/">Esri</a>'
            />
          </BaseLayer>
        </LayersControl>

        {/* Marker */}
        {waypoints.map((waypoint, index) => (
          <Marker key={index} position={waypoint.position}>
            <Popup>{waypoint.name}</Popup>
          </Marker>
        ))}

        {/* Polyline */}
        {polylines.map((polyline, index) => (
          <Polyline
            key={index}
            pathOptions={polyline.lineOptions || lineOptions}
            positions={polyline.position}
          >
            {polyline.name && <Popup>{polyline.name}</Popup>}
          </Polyline>
        ))}
      </MapContainer>
    </div>
  );
}
