import React from "react";
import { useContext } from "react";
import Map from "./Map";
import { DataContext } from "components/DataContext";

/**
 * A wrapper component that connects the `Map` component to the `DataContext`.
 * It retrieves map-related data (center, polylines, waypoints) from the context
 * and passes it to the `Map` component. It displays a loading message if the
 * map data is not yet available. This is useful for rendering the map within a
 * layout like GridStack where direct prop passing is not straightforward.
 *
 * @param {object} props - The component props (not directly used, but passed down).
 * @returns {React.ReactElement} The `Map` component populated with data from the context, or a loading indicator.
 */
const WrappedMap = (props) => {
  const { mapData } = useContext(DataContext);

  if (!mapData) {
    return <div className="empty">Loading map...</div>;
  }

  return (
    <Map
      className="track-map grid-map"
      center={mapData.center}
      polylines={mapData.polylines}
      waypoints={mapData.waypoints}
      autoFit={false}
      onLoadAutoFit={true}
    />
  );
};

export default WrappedMap;
