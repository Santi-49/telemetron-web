import { useEffect, useContext, useState, use } from "react";
import { useParams } from "react-router-dom";
import Header_Route from "components/Header_Route/Header_Route.jsx";
import { getTrack, getTrackGPX, postTrack } from "~/src/api/api.js";
import { MessageContext } from "components/FlashMessages/MessageContext.jsx";
import { AuthContext } from "components/Auth/AuthContext.jsx";
import Map from "components/Map/Map.jsx";
import { useLoading } from "components/LoadingContext";
import "./tracks.css";

export default function NewTrack({}) {
  const { addMessage } = useContext(MessageContext);
  const [track, setTrack] = useState({
    name: "New Track",
    location: "Unknown",
    checkpoints: [],
  });
  const [lines, setLines] = useState([]);
  const [gpxTrackLines, setGpxTrackLines] = useState([]);
  const [center, setCenter] = useState([41.569639, 2.25774]);
  const [gpxFile, setGpxFile] = useState(null);
  const [isCreatingCheckpoint, setIsCreatingCheckpoint] = useState(false);
  const [selectedCheckpointType, setSelectedCheckpointType] =
    useState("sector");
  const [currentCheckpointPoints, setCurrentCheckpointPoints] = useState([]);
  const [checkpointCounter, setCheckpointCounter] = useState(1);
  const { user } = useContext(AuthContext);
  const { start, stop } = useLoading();

  useEffect(() => {
    document.title = `New Track`;
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isCreatingCheckpoint) {
        cancelCheckpoint();
      }
      if (
        e.key === "Enter" &&
        isCreatingCheckpoint &&
        currentCheckpointPoints.length >= 2
      ) {
        completeCheckpoint();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isCreatingCheckpoint, currentCheckpointPoints]);

  useEffect(() => {
    // Prepare map data when track is updated
    if (track) {
      const checkpointLines = getLines(track);
      // Combine checkpoint lines with GPX track lines and current checkpoint being created
      const currentCheckpointLine =
        currentCheckpointPoints.length > 0
          ? [
              {
                position: currentCheckpointPoints.map((point) => [
                  point.lat,
                  point.lng,
                ]),
                lineOptions: {
                  color: getCheckpointColor(selectedCheckpointType),
                  weight: 3,
                  dashArray: "5, 5", // Dashed line for checkpoint being created
                },
                name: `New ${selectedCheckpointType} (${currentCheckpointPoints.length} points)`,
              },
            ]
          : [];
      setLines([
        ...gpxTrackLines,
        ...checkpointLines,
        ...currentCheckpointLine,
      ]);
    }
  }, [track, gpxTrackLines, currentCheckpointPoints, selectedCheckpointType]);

  let path = ["Settings", "Tracks", "New Track"];
  let dest = ["/settings", "/settings/tracks", `/settings/tracks/new`];

  // Parse GPX file and extract track data
  const parseGPX = (gpxContent) => {
    try {
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(gpxContent, "text/xml");

      // Check for parsing errors
      if (xmlDoc.getElementsByTagName("parsererror").length > 0) {
        throw new Error("Invalid GPX file format");
      }

      const tracks = [];
      const trackElements = xmlDoc.getElementsByTagName("trk");

      for (let i = 0; i < trackElements.length; i++) {
        const trackElement = trackElements[i];
        const trackSegments = trackElement.getElementsByTagName("trkseg");

        for (let j = 0; j < trackSegments.length; j++) {
          const segment = trackSegments[j];
          const trackPoints = segment.getElementsByTagName("trkpt");
          const points = [];

          for (let k = 0; k < trackPoints.length; k++) {
            const point = trackPoints[k];
            const lat = parseFloat(point.getAttribute("lat"));
            const lon = parseFloat(point.getAttribute("lon"));

            if (!isNaN(lat) && !isNaN(lon)) {
              points.push([lat, lon]);
            }
          }

          if (points.length > 0) {
            tracks.push({
              position: points,
              lineOptions: {
                color: "#000000",
                weight: 4,
                opacity: 0.8,
              },
              name: `GPX Track ${i + 1}-${j + 1}`,
            });
          }
        }
      }

      if (tracks.length > 0 && tracks[0].position.length > 0) {
        setCenter(tracks[0].position[0]);
      }

      return tracks;
    } catch (error) {
      console.error("Error parsing GPX:", error);
      addMessage({
        type: "danger",
        text: "Error parsing GPX file: " + error.message,
      });
      return [];
    }
  };

  // Handle map clicks for creating checkpoints
  const handleMapClick = (latlng) => {
    if (isCreatingCheckpoint) {
      const newPoint = { lat: latlng.lat, lng: latlng.lng };
      setCurrentCheckpointPoints((prev) => [...prev, newPoint]);
    }
  };

  // Complete checkpoint creation
  const completeCheckpoint = () => {
    if (currentCheckpointPoints.length < 2) {
      addMessage({
        type: "danger",
        text: "A checkpoint needs at least 2 points",
      });
      return;
    }

    const newCheckpoint = {
      name: `${
        selectedCheckpointType.charAt(0).toUpperCase() +
        selectedCheckpointType.slice(1)
      } ${checkpointCounter}`,
      type: selectedCheckpointType,
      points: currentCheckpointPoints.map((point) => ({
        lat: point.lat,
        lon: point.lng,
      })),
    };

    setTrack((prev) => ({
      ...prev,
      checkpoints: [...prev.checkpoints, newCheckpoint],
    }));

    setCurrentCheckpointPoints([]);
    setIsCreatingCheckpoint(false);
    setCheckpointCounter((prev) => prev + 1);

    addMessage({
      type: "success",
      text: `${selectedCheckpointType} checkpoint created with ${currentCheckpointPoints.length} points`,
    });
  };

  // Cancel checkpoint creation
  const cancelCheckpoint = () => {
    setCurrentCheckpointPoints([]);
    setIsCreatingCheckpoint(false);
    addMessage({
      type: "info",
      text: "Checkpoint creation cancelled",
    });
  };

  // Delete checkpoint
  const deleteCheckpoint = (checkpointIndex) => {
    setTrack((prev) => ({
      ...prev,
      checkpoints: prev.checkpoints.filter(
        (_, index) => index !== checkpointIndex
      ),
    }));
    addMessage({
      type: "info",
      text: "Checkpoint deleted",
    });
  };

  // Clear all checkpoints
  const clearAllCheckpoints = () => {
    setTrack((prev) => ({
      ...prev,
      checkpoints: [],
    }));
    setCheckpointCounter(1);
    addMessage({
      type: "info",
      text: "All checkpoints cleared",
    });
  };

  const Create_Track = {
    label: "Create Track",
    className: "btn btn-primary",
    onClick: async () => {
      if (!track.name || !track.location) {
        addMessage({
          type: "danger",
          text: "Track name and location are required",
        });
        return;
      }
      if (
        !track.checkpoints.some((checkpoint) => checkpoint.type === "finish")
      ) {
        addMessage({
          type: "danger",
          text: "At least one finish checkpoint is required",
        });
        return;
      }
      if (!gpxFile) {
        addMessage({ type: "danger", text: "GPX file is required" });
        return;
      }
      start();
      const result = await postTrack(track, gpxFile);
      stop();
      if (result.status === 200) {
        addMessage({ type: "success", text: "Track created successfully" });
        window.location.href = `/settings/track/${result.data.id}`;
      } else {
        addMessage({ type: "danger", text: "Error creating track" });
      }
    },
  };

  const uploadGPX = {
    label: gpxFile ? "Replace GPX" : "Upload GPX",
    className: !gpxFile ? "btn btn-outline-primary" : "btn btn-primary",
    onClick: async () => {
      const fileInput = document.createElement("input");
      fileInput.type = "file";
      fileInput.accept = ".gpx";
      fileInput.onchange = async (e) => {
        const file = e.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = async (e) => {
            const gpx = e.target.result;
            setGpxFile(gpx);

            // Parse and display GPX data
            const gpxTracks = parseGPX(gpx);
            setGpxTrackLines(gpxTracks);
          };
          reader.readAsText(file);
          addMessage({
            type: "success",
            text: `GPX file ${file.name} uploaded and parsed successfully`,
          });
        }
      };
      fileInput.click();
    },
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

  // Checkpoint creation functions
  const startCheckpointCreation = (type) => {
    setSelectedCheckpointType(type);
    setIsCreatingCheckpoint(true);
    setCurrentCheckpointPoints([]);
  };

  // Complete checkpoint button (shown when creating)
  const completeCheckpointBtn = {
    label: `Complete ${selectedCheckpointType} (${currentCheckpointPoints.length} points)`,
    className: `btn btn-${getCheckpointBootstrapColor(selectedCheckpointType)}`,
    onClick: completeCheckpoint,
  };

  // Dropdown for adding checkpoints
  const addCheckpointDropdown = {
    component: (
      <div className="dropdown" key="checkpoint-dropdown">
        <button
          className="btn btn-outline-primary dropdown-toggle"
          type="button"
          data-bs-toggle="dropdown"
          aria-expanded="false"
        >
          Add Checkpoint
        </button>
        <ul className="dropdown-menu">
          <li>
            <button
              className="dropdown-item d-flex align-items-center"
              onClick={() => startCheckpointCreation("start")}
            >
              <span
                className="checkpoint-color-indicator me-2"
                style={{ backgroundColor: "#00ff00" }}
              ></span>
              Start Checkpoint
            </button>
          </li>
          <li>
            <button
              className="dropdown-item d-flex align-items-center"
              onClick={() => startCheckpointCreation("finish")}
            >
              <span
                className="checkpoint-color-indicator me-2"
                style={{ backgroundColor: "#ff0000" }}
              ></span>
              Finish Checkpoint
            </button>
          </li>
          <li>
            <button
              className="dropdown-item d-flex align-items-center"
              onClick={() => startCheckpointCreation("sector")}
            >
              <span
                className="checkpoint-color-indicator me-2"
                style={{ backgroundColor: "#0000ff" }}
              ></span>
              Sector Checkpoint
            </button>
          </li>
          <li>
            <hr className="dropdown-divider" />
          </li>
          <li>
            <button
              className="dropdown-item d-flex align-items-center"
              onClick={() => startCheckpointCreation("pit entrance")}
            >
              <span
                className="checkpoint-color-indicator me-2"
                style={{ backgroundColor: "#ff8800" }}
              ></span>
              Pit Entrance
            </button>
          </li>
          <li>
            <button
              className="dropdown-item d-flex align-items-center"
              onClick={() => startCheckpointCreation("pit exit")}
            >
              <span
                className="checkpoint-color-indicator me-2"
                style={{ backgroundColor: "#ff8800" }}
              ></span>
              Pit Exit
            </button>
          </li>
        </ul>
      </div>
    ),
  };

  const cancelCheckpointBtn = {
    label: "Cancel Checkpoint",
    className: "btn btn-secondary",
    onClick: cancelCheckpoint,
  };

  const clearAllCheckpointsBtn = {
    label: "Clear All Checkpoints",
    className: "btn btn-outline-secondary",
    onClick: clearAllCheckpoints,
  };

  const clearGPX = {
    label: "Clear GPX",
    className: "btn btn-outline-danger",
    onClick: () => {
      setGpxFile(null);
      setGpxTrackLines([]);
      addMessage({
        type: "info",
        text: "GPX data cleared",
      });
    },
  };

  // Button groups based on current state
  const getButtons = () => {
    const baseButtons = [];

    // GPX upload/clear buttons
    baseButtons.push(uploadGPX);
    if (gpxFile) {
      baseButtons.push(clearGPX);
    }

    // Checkpoint creation buttons
    if (!isCreatingCheckpoint) {
      // Show dropdown for adding checkpoints
      baseButtons.push(addCheckpointDropdown);

      // Show clear all checkpoints button if there are checkpoints
      if (track.checkpoints.length > 0) {
        baseButtons.push(clearAllCheckpointsBtn);
      }
    } else {
      // Show complete and cancel buttons when creating checkpoint
      baseButtons.push(completeCheckpointBtn);
      baseButtons.push(cancelCheckpointBtn);
    }

    // Create track button (only if not creating checkpoint)
    if (!isCreatingCheckpoint) {
      baseButtons.push(Create_Track);
    }

    return baseButtons;
  };

  const buttons = getButtons();

  // Prepare map data when track is loaded
  const getLines = (track) => {
    // Create separate polylines for each checkpoint segment
    const polylines = track.checkpoints.map((checkpoint, index) => ({
      position: checkpoint.points.map((point) => [point.lat, point.lon]),
      lineOptions: {
        color: getCheckpointColor(checkpoint.type),
        weight: 3,
      },
      name: checkpoint.name,
    }));

    return polylines;
  };

  return (
    <>
      <Header_Route
        path={path}
        dest={dest}
        buttons={user.permissions > 2 ? buttons : []}
      />
      <div className="track-container">
        {/* Track Details Form */}
        <div className="track-details alert alert-light mb-3">
          <div className="row">
            <div className="col-md-6">
              <label htmlFor="trackName" className="form-label">
                Track Name
              </label>
              <input
                type="text"
                className="form-control"
                id="trackName"
                value={track.name}
                onChange={(e) =>
                  setTrack((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="Enter track name"
              />
            </div>
            <div className="col-md-6">
              <label htmlFor="trackLocation" className="form-label">
                Location
              </label>
              <input
                type="text"
                className="form-control"
                id="trackLocation"
                value={track.location}
                onChange={(e) =>
                  setTrack((prev) => ({ ...prev, location: e.target.value }))
                }
                placeholder="Enter track location"
              />
            </div>
          </div>
        </div>

        {isCreatingCheckpoint && (
          <div className="checkpoint-instructions alert alert-info mb-3">
            <strong>Creating {selectedCheckpointType} checkpoint:</strong> Click
            on the map to add points. You need at least 2 points to create a
            checkpoint.
            {currentCheckpointPoints.length > 0 && (
              <div className="mt-2">
                <small>Points added: {currentCheckpointPoints.length}</small>
              </div>
            )}
            <div className="mt-2">
              <small>
                <strong>Shortcuts:</strong> Press <kbd>Enter</kbd> to complete
                (min. 2 points) or <kbd>Esc</kbd> to cancel
              </small>
            </div>
          </div>
        )}

        {track.checkpoints.length > 0 && !isCreatingCheckpoint && (
          <div className="checkpoints-summary alert alert-secondary mb-3">
            <strong>Created Checkpoints ({track.checkpoints.length}):</strong>
            <div className="mt-2">
              {track.checkpoints.map((checkpoint, index) => (
                <span
                  key={index}
                  className="badge me-2 mb-1"
                  style={{
                    backgroundColor: getCheckpointColor(checkpoint.type),
                  }}
                >
                  {checkpoint.name} ({checkpoint.points.length} points)
                  <button
                    className="btn btn-sm ms-1 p-0"
                    style={{
                      color: "white",
                      background: "none",
                      border: "none",
                      fontSize: "12px",
                    }}
                    onClick={() => deleteCheckpoint(index)}
                    title="Delete checkpoint"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        <Map
          center={center}
          polylines={lines}
          waypoints={[]}
          onMapClick={handleMapClick}
          isClickMode={isCreatingCheckpoint}
        />
      </div>
    </>
  );
}
