// MapWithStyles.tsx

import React, { useState, useEffect, useRef } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  LayersControl,
  useMapEvents,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "./Map.css";

// Utility function to detect mobile devices
const isMobileDevice = () => {
  return (
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    ) || window.innerWidth <= 768
  );
};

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

// Map Control Handler Component
function MapControlHandler({ onCtrlStateChange, mobileToggleActive }) {
  const map = useMap();

  useEffect(() => {
    let isCtrlPressed = false;
    const isMobile = isMobileDevice();

    const enableMapInteractions = () => {
      map.scrollWheelZoom.enable();
      map.dragging.enable();
      map.doubleClickZoom.enable();
      map.boxZoom.enable();
      map.keyboard.enable();
    };

    const disableMapInteractions = () => {
      map.scrollWheelZoom.disable();
      map.dragging.disable();
      map.doubleClickZoom.disable();
      map.boxZoom.disable();
      map.keyboard.disable();
    };

    const handleKeyDown = (e) => {
      if (e.ctrlKey && !isCtrlPressed && !isMobile) {
        isCtrlPressed = true;
        // Enable map interactions immediately
        enableMapInteractions();

        // Notify parent component (this can be async)
        if (onCtrlStateChange) {
          onCtrlStateChange(true);
        }
      }
    };

    const handleKeyUp = (e) => {
      if (!e.ctrlKey && isCtrlPressed && !isMobile) {
        isCtrlPressed = false;
        // Disable map interactions immediately
        disableMapInteractions();

        // Notify parent component (this can be async)
        if (onCtrlStateChange) {
          onCtrlStateChange(false);
        }
      }
    };

    const handleBlur = () => {
      // Disable interactions when window loses focus
      if (isCtrlPressed && !isMobile) {
        isCtrlPressed = false;
        disableMapInteractions();

        // Notify parent component (this can be async)
        if (onCtrlStateChange) {
          onCtrlStateChange(false);
        }
      }
    };

    if (isMobile) {
      // Handle mobile toggle state
      if (mobileToggleActive) {
        enableMapInteractions();
      } else {
        disableMapInteractions();
      }
    } else {
      // Desktop: Add event listeners and initially disable interactions
      document.addEventListener("keydown", handleKeyDown, { passive: true });
      document.addEventListener("keyup", handleKeyUp, { passive: true });
      window.addEventListener("blur", handleBlur, { passive: true });

      // Initially disable all interactions for desktop
      disableMapInteractions();
    }

    // Cleanup function
    return () => {
      if (!isMobile) {
        document.removeEventListener("keydown", handleKeyDown);
        document.removeEventListener("keyup", handleKeyUp);
        window.removeEventListener("blur", handleBlur);
      }
    };
  }, [map, onCtrlStateChange, mobileToggleActive]);

  return null;
}

// Map Auto Fit Component
function MapAutoFit({ waypoints, polylines, autoFit, padding, onLoadAutoFit }) {
  const map = useMap();
  const initialFitDoneRef = useRef(false);

  useEffect(() => {
    // Only perform auto-fit if enabled
    if (
      (!autoFit && !onLoadAutoFit) ||
      (!waypoints.length && !polylines.length)
    )
      return;

    // If onLoadAutoFit is true, only fit bounds on initial load
    if (onLoadAutoFit && initialFitDoneRef.current) return;

    try {
      // Collect all latlngs from waypoints and polylines
      const bounds = L.latLngBounds([]);

      // Add waypoint positions
      waypoints.forEach((waypoint) => {
        bounds.extend(waypoint.position);
      });

      // Add polyline positions
      polylines.forEach((polyline) => {
        if (Array.isArray(polyline.position)) {
          polyline.position.forEach((pos) => {
            bounds.extend(pos);
          });
        }
      });

      // Only fit bounds if we have valid bounds
      if (bounds.isValid()) {
        map.fitBounds(bounds, {
          padding: padding || [30, 30], // Add some padding around the bounds
          maxZoom: 18, // Avoid zooming in too much
          animate: true, // Smooth animation
        });

        // Mark that we've done the initial fit
        if (onLoadAutoFit) {
          initialFitDoneRef.current = true;
        }
      }
    } catch (error) {
      console.error("Error fitting bounds:", error);
    }
  }, [map, waypoints, polylines, autoFit, onLoadAutoFit, padding]);

  useEffect(() => {
    console.log("Map component rendered with polylines:", polylines);
  }, [polylines]);

  return null;
}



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
  autoFit = true, // Default to true for auto-fitting all elements
  onLoadAutoFit = false, // When true, auto-fit only happens on initial load
  fitPadding = [50, 50], // Padding around the fitted bounds
}) {
  const lineOptions = { color: "red" };
  const [isCtrlActive, setIsCtrlActive] = useState(false);
  const [mobileToggleActive, setMobileToggleActive] = useState(false);
  const isMobile = isMobileDevice();

  const handleCtrlStateChange = (isActive) => {
    setIsCtrlActive(isActive);
  };

  const handleMobileToggle = () => {
    const newState = !mobileToggleActive;
    setMobileToggleActive(newState);
    setIsCtrlActive(newState);
  };

  return (
    <div
      className={`map ${isClickMode ? "map-click-mode" : ""} ${
        isCtrlActive ? "map-ctrl-active" : ""
      } ${isMobile ? "map-mobile" : ""}`}
    >
      {/* Mobile Toggle Button */}
      {isMobile && (
        <button
          className={`mobile-map-toggle ${mobileToggleActive ? "active" : ""}`}
          onClick={handleMobileToggle}
          aria-label="Toggle map interactions"
        >
          <span className="toggle-icon">
            {mobileToggleActive ? "🔓" : "🔒"}
          </span>
          <span className="toggle-text">
            {mobileToggleActive ? "Map Unlocked" : "Tap to Unlock Map"}
          </span>
        </button>
      )}
      <MapContainer
        className="map"
        center={center}
        zoom={zoom}
        maxZoom={20}
        zoomDelta={0.125} // Makes zoom increments smaller (default is 1)
        zoomSnap={0.125} // Makes zoom level snap to multiples of 0.25
        style={{ height: "100%", width: "100%" }}
        scrollWheelZoom={false}
        dragging={false}
        doubleClickZoom={false}
        boxZoom={false}
        keyboard={false}
        attributionControl={false}
      >
        <MapControlHandler
          onCtrlStateChange={handleCtrlStateChange}
          mobileToggleActive={mobileToggleActive}
        />
        <MapClickHandler onMapClick={onMapClick} isClickMode={isClickMode} />
        <MapAutoFit
          waypoints={waypoints}
          polylines={polylines}
          autoFit={autoFit}
          onLoadAutoFit={onLoadAutoFit}
          padding={fitPadding}
        />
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
