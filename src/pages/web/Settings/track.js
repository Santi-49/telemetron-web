const getMapData = (track) => {
    if (!track.points) return { center: [0, 0], polylines: [], waypoints: [] };

    // Calculate center as average of all point positions
    const allPointPositions = track.points.flatMap((point) => point);
    const avgLat =
      allPointPositions.reduce((sum, point) => sum + point.lat, 0) /
      allPointPositions.length;
    const avgLon =
      allPointPositions.reduce((sum, point) => sum + point.lon, 0) /
      allPointPositions.length;
    const center = [avgLat, avgLon];

    // Create single waypoint with track name at center
    const waypoints = [
      {
        position: center,
        name: track.track.name,
      },
    ];

    // Create separate polylines for each checkpoint segment
    const polylines = track.checkpoints.map((checkpoint, index) => ({
      position: checkpoint.points.map((point) => [point.lat, point.lon]),
      lineOptions: {
        color: getCheckpointColor(checkpoint.type),
        weight: 3,
      },
      name: checkpoint.name,
    }));

    // Create a single polyline for the track path
    const trackPath = track.points.map((point) => [point.lat, point.lon]);
    polylines.push({
      position: trackPath,
      lineOptions: { color: "#000000", weight: 2, dashArray: "5, 5" }, // Black dashed line for the track path
      name: "Track Path",
    });

    return { center, polylines, waypoints };
  };

const getCheckpointColor = (type) => {
const colors = {
    start: "#00ff00", // Green
    finish: "#ff0000", // Red
    sector: "#0000ff", // Blue
    "pit entrance": "#ff8800", // Orange
    "pit exit": "#ff8800", // Orange
};
return colors[type] || "#800080"; // Purple for unknown types
};

export { getMapData, getCheckpointColor };