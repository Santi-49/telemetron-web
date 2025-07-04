import { useEffect, useContext, useState, use } from "react";
import { useParams } from "react-router-dom";
import Header_Route from "components/Header_Route/Header_Route.jsx";
import { getTrack, getTrackGPX } from "~/src/api/api.js";
import { MessageContext } from "components/FlashMessages/MessageContext.jsx";
import { AuthContext } from "components/Auth/AuthContext.jsx";
import Map from "components/Map/Map.jsx";
import Table from "components/Table/Table.jsx";
import { useLoading } from "components/LoadingContext";

export default function Track({}) {
  const { id } = useParams();
  const { addMessage } = useContext(MessageContext);
  const [track, setTrack] = useState(null);
  const [mapData, setMapData] = useState(null);
  const { user } = useContext(AuthContext);
  const { start, stop } = useLoading();

  // Define filters for the checkpoint table
  const filters = {
    name: { type: "text" },
  };

  const fetchTrack = async (id) => {
    start();
    const result = await getTrack(id);
    if (result.status === 200) {
      setTrack(result.data);
      setMapData(getMapData(result.data));
    } else {
      addMessage({ type: "danger", text: "Error fetching track" });
    }
    stop();
  };

  useEffect(() => {
    document.title = "Loading Track";
    fetchTrack(id);
  }, [id]);

  useEffect(() => {
    if (track) {
      document.title = `Track ${track.track.name}`;
    }
    else {
      document.title = "Loading Track";
    }
  }, [track]);

  let path = ["Settings", "Tracks", track ? track.track.name : "Loading..."];
  let dest = ["/settings", "/settings/tracks", `/settings/track/${id}`];

  const track_data = {
    label: "Download Track Data",
    className: "btn btn-secondary",
    onClick: async (data) => {
      const trackDataToDownload = {
        ...track,
        points: undefined, // Remove the points array
      };

      const blob = new Blob([JSON.stringify(trackDataToDownload)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `track_${track.track.name}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    },
  };

  const gpx = {
    label: "Download GPX",
    className: "btn btn-secondary",
    onClick: async (data) => {
      const response = await getTrackGPX(id);
      if (response.status === 200) {
        // response.data is text/plain, so we need to handle it as a Blob
        const blob = new Blob([response.data], { type: "application/gpx+xml" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `track_${track.track.name}.gpx`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
    },
  };

  const buttons = [track_data, gpx];

  // Prepare map data when track is loaded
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

  // Get color based on checkpoint type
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

  // Get Bootstrap color class for checkpoint type
  const getCheckpointBootstrapColor = (type) => {
    const colors = {
      start: "success",
      finish: "danger",
      sector: "primary",
      "pit entrance": "warning",
      "pit exit": "warning",
    };
    return colors[type] || "secondary";
  };

  // Get checkpoint name by number
  const getCheckpointNameByNumber = (number) => {
    const checkpoint = track?.checkpoints?.find(
      (cp, index) => index + 1 === number
    );
    return checkpoint ? checkpoint.name : `Checkpoint ${number}`;
  };

  return (
    <>
      <Header_Route
        path={path}
        dest={dest}
        buttons={user.permissions > 2 ? buttons : []}
        fixed={true}
      />

      {track && (
        <>
          {/* Track Details Display */}
          <div className="track-details alert alert-light mb-3">
            <div className="row">
              <div className="col-md-6">
                <label className="form-label">Track Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={track.track.name}
                  readOnly
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Location</label>
                <input
                  type="text"
                  className="form-control"
                  value={track.track.location}
                  readOnly
                />
              </div>
            </div>
            <div className="row mt-3">
              <div className="col-md-4">
                <label className="form-label">Creation Date</label>
                <input
                  type="text"
                  className="form-control"
                  value={track.track.creation ? new Date(track.track.creation).toLocaleDateString() : 'Not specified'}
                  readOnly
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Length</label>
                <input
                  type="text"
                  className="form-control"
                  value={track.track.length ? `${track.track.length} m` : 'Not specified'}
                  readOnly
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Elevation Gain</label>
                <input
                  type="text"
                  className="form-control"
                  value={track.track.elevation_gain ? `${track.track.elevation_gain} m` : 'Not specified'}
                  readOnly
                />
              </div>
            </div>
          </div>

          <Map
            className="track-map"
            center={mapData.center}
            polylines={mapData.polylines}
            waypoints={mapData.waypoints}
          />

          {/* Checkpoints Table */}
          {track.checkpoints && track.checkpoints.length > 0 && (
            <div className="checkpoints-table-container mt-4">
              <h5>Checkpoints</h5>
              <Table
                headers={["#", "Type", "Name", "Previous", "Points"]}
                cols={[
                  "index",
                  "typeComponent",
                  "name",
                  "previous",
                  "pointsCount",
                ]}
                rows={track.checkpoints.map((checkpoint, index) => ({
                  index: checkpoint.number,
                  typeComponent: (
                    <span
                      className="badge"
                      style={{
                        backgroundColor: getCheckpointColor(checkpoint.type),
                      }}
                    >
                      {checkpoint.type}
                    </span>
                  ),
                  name: checkpoint.name,
                  previous: checkpoint.previous
                    ? Array.isArray(checkpoint.previous)
                      ? checkpoint.previous.join(", ")
                      : checkpoint.previous
                    : "None",
                  pointsCount: (
                    <span className="badge bg-secondary">
                      {checkpoint.points.length}
                    </span>
                  ),
                }))}
                isLoading={false}
                filter_types={filters}
              />
            </div>
          )}

          {/* Sectors Table */}
          {track.sectors && track.sectors.length > 0 && (
            <div className="sectors-table-container mt-4">
              <h5>Sectors</h5>
              <Table
                headers={["Name", "Start Checkpoint", "End Checkpoint"]}
                cols={["name", "startCheckpoint", "endCheckpoint"]}
                rows={track.sectors.map((sector, index) => ({
                  name: sector.name,
                  startCheckpoint: `${sector.start}. ${getCheckpointNameByNumber(sector.start)}`,
                  endCheckpoint: `${sector.end}. ${getCheckpointNameByNumber(sector.end)}`,
                }))}
                isLoading={false}
              />
            </div>
          )}
        </>
      )}
    </>
  );
}
