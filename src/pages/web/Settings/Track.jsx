import { useEffect, useContext, useState, use } from "react";
import { useParams } from "react-router-dom";
import Header_Route from "components/Header_Route/Header_Route.jsx";
import { getTrack, getTrackGPX } from "~/src/api/api.js";
import { MessageContext } from "components/FlashMessages/MessageContext.jsx";
import { AuthContext } from "components/Auth/AuthContext.jsx";
import Map from "components/Map/Map.jsx";
import Table from "components/Table/Table.jsx";
import { useLoading } from "components/LoadingContext";
import { getMapData, getCheckpointColor } from "./track.js";

/**
 * A page component for viewing the detailed information of a specific track.
 * It fetches track data based on the ID from the URL and displays the track's path,
 * checkpoints, and sectors on an interactive map and in tables. Users can also
 * download the track's raw data in JSON format or its GPX trace.
 *
 * @returns {React.ReactElement} The Track details page component.
 */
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

          <div className="track-map-container">

          <Map
            className="track-map"
            center={mapData.center}
            polylines={mapData.polylines}
            waypoints={mapData.waypoints}
            />
            </div>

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
