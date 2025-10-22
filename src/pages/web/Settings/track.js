/**
 * Processes a raw track data object and transforms it into a format suitable for the Map component.
 * It calculates the center of the track, creates polylines for the main track path and each checkpoint,
 * and generates a central waypoint.
 *
 * @param {object} track - The track data object, containing `points`, `track.name`, and `checkpoints`.
 * @returns {{center: [number, number], polylines: Array<object>, waypoints: Array<object>}} An object containing the center coordinates, an array of polylines, and an array of waypoints for the map.
 */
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

/**
 * Returns a specific hex color code based on the type of a checkpoint.
 * This is used for consistent color-coding of checkpoints on the map.
 *
 * @param {string} type - The type of the checkpoint (e.g., 'start', 'finish', 'sector').
 * @returns {string} The corresponding hex color code.
 */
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

/**
 * Generates a distinct color based on the lap number
 * @param {number} lapNumber - The lap number to generate a color for
 * @returns {string} A hex color code
 */
const getLapColor = (lapNumber) => {
  // Predefined array of visually distinct colors
  const colorPalette = [
    "#e41a1c", // Red
    "#377eb8", // Blue
    "#4daf4a", // Green
    "#984ea3", // Purple
    "#ff7f00", // Orange
    "#ffff33", // Yellow
    "#a65628", // Brown
    "#f781bf", // Pink
    "#999999", // Grey
    "#1b9e77", // Teal
    "#d95f02", // Burnt orange
    "#7570b3", // Lavender
    "#e7298a", // Magenta
    "#66a61e", // Lime
    "#e6ab02"  // Gold
  ];
  
  // Use modulo to cycle through colors if there are more laps than colors
  if (lapNumber) {
    return colorPalette[(lapNumber - 1) % colorPalette.length];
  } else {
    // If lapNumber is not provided or is zero, return a default color
    return "#000000"; // Black for unknown laps
  }
};

export { getMapData, getCheckpointColor, getLapColor };