import React from "react";
import { useContext } from "react";
import Map from "./Map";
import { DataContext } from "components/DataContext";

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
