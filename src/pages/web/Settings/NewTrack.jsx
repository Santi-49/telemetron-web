import { useEffect, useContext, useState, use } from "react";
import { Navigate, useParams } from "react-router-dom";
import Header_Route from "components/Header_Route/Header_Route.jsx";
import { postTrack } from "~/src/api/api.js";
import { MessageContext } from "components/FlashMessages/MessageContext.jsx";
import { AuthContext } from "components/Auth/AuthContext.jsx";
import Map from "components/Map/Map.jsx";
import Table from "components/Table/Table.jsx";
import { useLoading } from "components/LoadingContext";
import PopUp from "components/PopUp/PopUp";
import "./tracks.css";
import { useNavigate } from "react-router-dom";

/**
 * A page component for creating and defining new tracks.
 * It provides an interactive interface where users can:
 * 1. Upload a GPX file to define the physical path of the track.
 * 2. View the track path on an interactive map.
 * 3. Define checkpoints (start, finish, sector, pit-in/out) by clicking on the map.
 * 4. Manage checkpoints and sectors in tables, including editing names and relationships.
 * 5. Import a full track definition from a JSON file.
 * 6. Submit the final track data, including the GPX file, to the server.
 *
 * The component includes validation to ensure data integrity before submission.
 *
 * @returns {React.ReactElement} The New Track creation page component.
 */
export default function NewTrack({}) {
  const { addMessage } = useContext(MessageContext);
  const [track, setTrack] = useState({
    name: "New Track",
    location: "Unknown",
    checkpoints: [],
    sectors: [],
  });
  const [lines, setLines] = useState([]);
  const [gpxTrackLines, setGpxTrackLines] = useState([]);
  const [center, setCenter] = useState(null);
  const [gpxFile, setGpxFile] = useState(null);
  const [isCreatingCheckpoint, setIsCreatingCheckpoint] = useState(false);
  const [selectedCheckpointType, setSelectedCheckpointType] =
    useState("sector");
  const [currentCheckpointPoints, setCurrentCheckpointPoints] = useState([]);
  const [checkpointCounter, setCheckpointCounter] = useState(1);
  const { user } = useContext(AuthContext);
  const { start, stop } = useLoading();
  const navigate = useNavigate();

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

  // Parse and load track data from JSON file
  const parseTrackJSON = (jsonContent) => {
    try {
      const data = JSON.parse(jsonContent);

      // Validate required structure
      if (!data.track || !data.checkpoints) {
        throw new Error("Invalid JSON format: missing track or checkpoints");
      }

      // Extract track data
      const trackData = {
        name: data.track.name || "New Track",
        location: data.track.location || "Unknown",
        checkpoints: [],
        sectors: data.sectors || [],
      };

      // Process checkpoints
      const checkpoints = data.checkpoints.map((checkpoint, index) => ({
        name: checkpoint.name || `Checkpoint ${index + 1}`,
        type: checkpoint.type || "sector",
        number: index + 1, // Always assign sequential numbers based on array position
        previous: checkpoint.previous || null, // Add previous field
        points: checkpoint.points.map((point) => ({
          lat: point.lat,
          lon: point.lon,
        })),
      }));

      // Ensure checkpoint names are unique
      const usedNames = new Set();
      checkpoints.forEach((checkpoint, index) => {
        let originalName = checkpoint.name;
        let uniqueName = originalName;
        let counter = 1;

        while (usedNames.has(uniqueName.toLowerCase())) {
          uniqueName = `${originalName} (${counter})`;
          counter++;
        }

        usedNames.add(uniqueName.toLowerCase());
        checkpoints[index].name = uniqueName;
      });

      trackData.checkpoints = checkpoints;

      // Process sectors and validate checkpoint references
      let validSectors = [];
      if (data.sectors && Array.isArray(data.sectors)) {
        validSectors = data.sectors
          .map((sector) => ({
            name: sector.name || `Sector ${validSectors.length + 1}`,
            start: sector.start,
            end: sector.end,
          }))
          .filter((sector) => {
            // Validate that start and end checkpoint numbers are valid
            return (
              sector.start >= 1 &&
              sector.start <= checkpoints.length &&
              sector.end >= 1 &&
              sector.end <= checkpoints.length &&
              sector.start !== sector.end
            );
          });
      }
      trackData.sectors = validSectors;

      // Update track state
      setTrack(trackData);

      // Update checkpoint counter based on highest number
      const maxNumber = Math.max(
        ...checkpoints.map((cp, index) => index + 1),
        0
      );
      setCheckpointCounter(maxNumber + 1);

      // If there are checkpoints, center map on first checkpoint
      if (checkpoints.length > 0 && checkpoints[0].points.length > 0) {
        const firstPoint = checkpoints[0].points[0];
        setCenter([firstPoint.lat, firstPoint.lon]);
      }

      addMessage({
        type: "success",
        text: `Track data loaded successfully: ${trackData.name} with ${checkpoints.length} checkpoints and ${validSectors.length} sectors`,
      });
    } catch (error) {
      console.error("Error parsing JSON:", error);
      addMessage({
        type: "danger",
        text: "Error parsing JSON file: " + error.message,
      });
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

    // Generate unique checkpoint name
    const baseCheckpointName = `${
      selectedCheckpointType.charAt(0).toUpperCase() +
      selectedCheckpointType.slice(1)
    } ${checkpointCounter}`;

    let checkpointName = baseCheckpointName;
    let counter = 1;

    // Ensure the name is unique
    while (
      track.checkpoints.some(
        (cp) => cp.name.toLowerCase() === checkpointName.toLowerCase()
      )
    ) {
      checkpointName = `${baseCheckpointName} (${counter})`;
      counter++;
    }

    const newCheckpoint = {
      name: checkpointName,
      type: selectedCheckpointType,
      number: track.checkpoints.length + 1, // Auto-assign based on position
      previous: null, // Initialize with null
      points: currentCheckpointPoints.map((point) => ({
        lat: point.lat,
        lon: point.lng,
      })),
    };

    setTrack((prev) => {
      const newCheckpoints = [...prev.checkpoints, newCheckpoint];
      // Update all numbers to ensure consistency
      return {
        ...prev,
        checkpoints: updateCheckpointNumbers(newCheckpoints),
      };
    });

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

  // Update checkpoint numbers to match their position in the array
  const updateCheckpointNumbers = (checkpoints) => {
    return checkpoints.map((checkpoint, index) => ({
      ...checkpoint,
      number: index + 1,
    }));
  };

  // Delete checkpoint
  const deleteCheckpoint = (checkpointIndex) => {
    setTrack((prev) => {
      const deletedCheckpointName = prev.checkpoints[checkpointIndex].name;
      const deletedCheckpointNumber = checkpointIndex + 1;

      const updatedCheckpoints = prev.checkpoints
        .filter((_, index) => index !== checkpointIndex)
        .map((checkpoint) => {
          // Remove the deleted checkpoint from any previous lists
          if (
            checkpoint.previous &&
            checkpoint.previous.includes(deletedCheckpointName)
          ) {
            const updatedPrevious = checkpoint.previous.filter(
              (prevName) => prevName !== deletedCheckpointName
            );
            return {
              ...checkpoint,
              previous: updatedPrevious.length > 0 ? updatedPrevious : null,
            };
          }
          return checkpoint;
        });

      // Update sector references
      const updatedSectors = prev.sectors
        .map((sector) => {
          let newStart = sector.start;
          let newEnd = sector.end;

          // If sector references the deleted checkpoint, we need to handle it
          if (
            sector.start === deletedCheckpointNumber ||
            sector.end === deletedCheckpointNumber
          ) {
            // Remove sectors that reference the deleted checkpoint
            return null;
          }

          // Adjust checkpoint numbers for sectors that reference checkpoints after the deleted one
          if (sector.start > deletedCheckpointNumber) {
            newStart = sector.start - 1;
          }
          if (sector.end > deletedCheckpointNumber) {
            newEnd = sector.end - 1;
          }

          return {
            ...sector,
            start: newStart,
            end: newEnd,
          };
        })
        .filter((sector) => sector !== null); // Remove null sectors

      // Update numbers after deletion
      return {
        ...prev,
        checkpoints: updateCheckpointNumbers(updatedCheckpoints),
        sectors: updatedSectors,
      };
    });
    addMessage({
      type: "info",
      text: "Checkpoint deleted and sector references updated",
    });
  };

  // Edit checkpoint name
  const editCheckpointName = (checkpointIndex, newName) => {
    if (!newName.trim()) {
      addMessage({
        type: "danger",
        text: "Checkpoint name cannot be empty",
      });
      return;
    }

    // Check if name is already used by another checkpoint
    const isDuplicate = track.checkpoints.some(
      (checkpoint, index) =>
        index !== checkpointIndex &&
        checkpoint.name.trim().toLowerCase() === newName.trim().toLowerCase()
    );

    if (isDuplicate) {
      addMessage({
        type: "danger",
        text: `Checkpoint name "${newName.trim()}" is already in use`,
      });
      return;
    }

    setTrack((prev) => {
      const oldName = prev.checkpoints[checkpointIndex].name;
      const updatedCheckpoints = prev.checkpoints.map((checkpoint, index) => {
        if (index === checkpointIndex) {
          // Update the checkpoint being renamed
          return { ...checkpoint, name: newName.trim() };
        } else if (
          checkpoint.previous &&
          checkpoint.previous.includes(oldName)
        ) {
          // Update any checkpoint that has the old name in its previous list
          return {
            ...checkpoint,
            previous: checkpoint.previous.map((prevName) =>
              prevName === oldName ? newName.trim() : prevName
            ),
          };
        }
        return checkpoint;
      });

      return {
        ...prev,
        checkpoints: updatedCheckpoints,
      };
    });
  };

  // Edit checkpoint previous with validation
  const editCheckpointPrevious = (checkpointIndex, selectedPreviousNames) => {
    setTrack((prev) => ({
      ...prev,
      checkpoints: prev.checkpoints.map((checkpoint, index) =>
        index === checkpointIndex
          ? {
              ...checkpoint,
              previous:
                selectedPreviousNames.length > 0 ? selectedPreviousNames : null,
            }
          : checkpoint
      ),
    }));
  };

  // Get available checkpoint names for the previous dropdown (excluding current checkpoint)
  const getAvailableCheckpointNames = () => {
    return track.checkpoints.map((checkpoint) => checkpoint.name);
  };

  // Sector management functions
  const addSector = () => {
    if (track.checkpoints.length < 2) {
      addMessage({
        type: "danger",
        text: "At least 2 checkpoints are needed to create a sector",
      });
      return;
    }

    // Generate unique sector name
    let sectorName = `Sector ${track.sectors.length + 1}`;
    let counter = 1;
    while (
      track.sectors.some(
        (sector) => sector.name.toLowerCase() === sectorName.toLowerCase()
      )
    ) {
      sectorName = `Sector ${track.sectors.length + 1} (${counter})`;
      counter++;
    }

    const newSector = {
      name: sectorName,
      start: 1, // Default to first checkpoint number
      end: 2, // Default to second checkpoint number
    };

    setTrack((prev) => ({
      ...prev,
      sectors: [...prev.sectors, newSector],
    }));

    addMessage({
      type: "success",
      text: "New sector added",
    });
  };

  const deleteSector = (sectorIndex) => {
    setTrack((prev) => ({
      ...prev,
      sectors: prev.sectors.filter((_, index) => index !== sectorIndex),
    }));
    addMessage({
      type: "info",
      text: "Sector deleted",
    });
  };

  const editSectorName = (sectorIndex, newName) => {
    if (!newName.trim()) {
      addMessage({
        type: "danger",
        text: "Sector name cannot be empty",
      });
      return;
    }

    // Check if name is already used by another sector
    const isDuplicate = track.sectors.some(
      (sector, index) =>
        index !== sectorIndex &&
        sector.name.trim().toLowerCase() === newName.trim().toLowerCase()
    );

    if (isDuplicate) {
      addMessage({
        type: "danger",
        text: `Sector name "${newName.trim()}" is already in use`,
      });
      return;
    }

    setTrack((prev) => ({
      ...prev,
      sectors: prev.sectors.map((sector, index) =>
        index === sectorIndex ? { ...sector, name: newName.trim() } : sector
      ),
    }));
  };

  const editSectorStart = (sectorIndex, checkpointNumber) => {
    const currentSector = track.sectors[sectorIndex];

    // Check if the new start-end pair would be unique
    if (!isSectorPairUnique(checkpointNumber, currentSector.end, sectorIndex)) {
      addMessage({
        type: "danger",
        text: `A sector with start checkpoint ${checkpointNumber} and end checkpoint ${currentSector.end} already exists`,
      });
      return;
    }

    setTrack((prev) => ({
      ...prev,
      sectors: prev.sectors.map((sector, index) =>
        index === sectorIndex ? { ...sector, start: checkpointNumber } : sector
      ),
    }));
  };

  const editSectorEnd = (sectorIndex, checkpointNumber) => {
    const currentSector = track.sectors[sectorIndex];

    // Check if the new start-end pair would be unique
    if (
      !isSectorPairUnique(currentSector.start, checkpointNumber, sectorIndex)
    ) {
      addMessage({
        type: "danger",
        text: `A sector with start checkpoint ${currentSector.start} and end checkpoint ${checkpointNumber} already exists`,
      });
      return;
    }

    setTrack((prev) => ({
      ...prev,
      sectors: prev.sectors.map((sector, index) =>
        index === sectorIndex ? { ...sector, end: checkpointNumber } : sector
      ),
    }));
  };

  // Get checkpoint name by number
  const getCheckpointNameByNumber = (number) => {
    const checkpoint = track.checkpoints.find(
      (cp, index) => index + 1 === number
    );
    return checkpoint ? checkpoint.name : `Checkpoint ${number}`;
  };

  // Check if a sector start-end pair is unique
  const isSectorPairUnique = (start, end, excludeIndex = -1) => {
    return !track.sectors.some((sector, index) => {
      if (index === excludeIndex) return false; // Skip the sector being edited
      return sector.start === start && sector.end === end;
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

      // Validate sectors
      for (let i = 0; i < track.sectors.length; i++) {
        const sector = track.sectors[i];
        if (sector.start === sector.end) {
          addMessage({
            type: "danger",
            text: `Sector "${sector.name}" cannot have the same start and end checkpoint`,
          });
          return;
        }
        if (sector.start < 1 || sector.start > track.checkpoints.length) {
          addMessage({
            type: "danger",
            text: `Sector "${sector.name}" has invalid start checkpoint`,
          });
          return;
        }
        if (sector.end < 1 || sector.end > track.checkpoints.length) {
          addMessage({
            type: "danger",
            text: `Sector "${sector.name}" has invalid end checkpoint`,
          });
          return;
        }
      }

      // Check for duplicate sector pairs
      const sectorPairs = new Set();
      for (let i = 0; i < track.sectors.length; i++) {
        const sector = track.sectors[i];
        const pairKey = `${sector.start}-${sector.end}`;
        if (sectorPairs.has(pairKey)) {
          addMessage({
            type: "danger",
            text: `Duplicate sector found: Multiple sectors have the same start (${sector.start}) and end (${sector.end}) checkpoints`,
          });
          return;
        }
        sectorPairs.add(pairKey);
      }

      start();
      console.log("Creating track with data:", track);
      const result = await postTrack(track, gpxFile);
      stop();
      if (result.status === 201) {
        addMessage({ type: "success", text: "Track created successfully" });
        navigate("/settings/tracks");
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
          // Store the actual File object for API upload
          setGpxFile(file);

          // Read file content for parsing and display
          const reader = new FileReader();
          reader.onload = async (e) => {
            const gpx = e.target.result;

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

  const uploadJSON = {
    label: "Upload JSON",
    className: "btn btn-outline-info",
    onClick: async () => {
      const fileInput = document.createElement("input");
      fileInput.type = "file";
      fileInput.accept = ".json";
      fileInput.onchange = async (e) => {
        const file = e.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = async (e) => {
            const jsonContent = e.target.result;
            parseTrackJSON(jsonContent);
          };
          reader.readAsText(file);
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

  const addSectorBtn = {
    label: "Add Sector",
    className: "btn btn-outline-success",
    onClick: addSector,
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

    // JSON upload button
    baseButtons.push(uploadJSON);

    // Checkpoint creation buttons
    if (!isCreatingCheckpoint) {
      // Show dropdown for adding checkpoints
      baseButtons.push(addCheckpointDropdown);
      // Show add sector button if there are checkpoints
      if (track.checkpoints.length >= 2) {
        baseButtons.push(addSectorBtn);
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
        fixed={true}
      />
      {/* <div className="track-container"> */}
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

      {center ? (
        <div className="track-map-container">
          <Map
            className="track-map"
            center={center}
            polylines={lines}
            waypoints={[]}
            onMapClick={handleMapClick}
            isClickMode={isCreatingCheckpoint}
            autoFit={false}
            onLoadAutoFit={true}
          />
        </div>
      ) : (
        <div className="alert alert-info">
          First upload a GPX file to display the map
        </div>
      )}

      {/* Checkpoints Table */}
      {track.checkpoints.length > 0 && !isCreatingCheckpoint && (
        <div className="checkpoints-table-container mt-4">
          <h5>Checkpoints</h5>
          <Table
            headers={["#", "Type", "Name", "Previous", "Points"]}
            cols={[
              "index",
              "typeComponent",
              "nameInput",
              "previousInput",
              "pointsCount",
            ]}
            rows={track.checkpoints.map((checkpoint, index) => ({
              index: index + 1,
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
              nameInput: (
                <input
                  type="text"
                  className="form-control form-control-sm"
                  value={checkpoint.name}
                  onChange={(e) => editCheckpointName(index, e.target.value)}
                  placeholder="Enter checkpoint name"
                />
              ),
              previousInput: (
                <PopUp
                  title="Select Previous Checkpoints"
                  openButton={
                    <button className="btn btn-outline-secondary btn-sm">
                      {checkpoint.previous
                        ? `Previous: ${checkpoint.previous.join(", ")}`
                        : "Select Previous"}
                    </button>
                  }
                  width="500px"
                  submitButtons={[
                    {
                      label: "Accept",
                      className: "btn btn-primary",
                      onClick: () => {
                        console.log("Submit clicked");
                      },
                    },
                  ]}
                >
                  <div className="dropdown whide-dropdown">
                    <button
                      className="btn btn-primary dropdown-toggle whide-dropdown"
                      type="button"
                      id="dropdownMenuButton1"
                      data-bs-toggle="dropdown"
                      aria-expanded="false"
                    >
                      Select multiple options for {checkpoint.name}
                    </button>
                    <ul
                      className="dropdown-menu whide-dropdown"
                      aria-labelledby="dropdownMenuButton1"
                    >
                      {getAvailableCheckpointNames().map(
                        (uniqueItem, index2) => {
                          return (
                            <li key={index2}>
                              <a
                                className={
                                  checkpoint.previous &&
                                  checkpoint.previous.includes(uniqueItem)
                                    ? "dropdown-item active"
                                    : "dropdown-item"
                                }
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();

                                  if (
                                    checkpoint.previous &&
                                    checkpoint.previous.includes(uniqueItem)
                                  ) {
                                    // Remove from previous
                                    editCheckpointPrevious(
                                      index,
                                      checkpoint.previous.filter(
                                        (item) => item !== uniqueItem
                                      )
                                    );
                                  } else {
                                    // Add to previous
                                    editCheckpointPrevious(index, [
                                      ...(checkpoint.previous || []),
                                      uniqueItem,
                                    ]);
                                  }
                                }}
                              >
                                {uniqueItem}
                              </a>
                            </li>
                          );
                        }
                      )}
                    </ul>
                  </div>
                </PopUp>
              ),
              pointsCount: (
                <span className="badge bg-secondary">
                  {checkpoint.points.length}
                </span>
              ),
              originalIndex: index, // Store original index for deletion
            }))}
            onDelete={(row) => deleteCheckpoint(row.originalIndex)}
            isLoading={false}
          />
        </div>
      )}

      {/* Sectors Table */}
      {track.sectors.length > 0 && !isCreatingCheckpoint && (
        <div className="sectors-table-container mt-4">
          <h5>Sectors</h5>
          <Table
            headers={["Name", "Start Checkpoint", "End Checkpoint"]}
            cols={["nameInput", "startSelect", "endSelect"]}
            rows={track.sectors.map((sector, index) => ({
              nameInput: (
                <input
                  type="text"
                  className="form-control form-control-sm"
                  value={sector.name}
                  onChange={(e) => editSectorName(index, e.target.value)}
                  placeholder="Enter sector name"
                />
              ),
              startSelect: (
                <select
                  className="form-select form-select-sm"
                  value={sector.start}
                  onChange={(e) =>
                    editSectorStart(index, parseInt(e.target.value))
                  }
                >
                  {track.checkpoints.map((checkpoint, cpIndex) => (
                    <option key={cpIndex} value={cpIndex + 1}>
                      {cpIndex + 1}. {checkpoint.name}
                    </option>
                  ))}
                </select>
              ),
              endSelect: (
                <select
                  className="form-select form-select-sm"
                  value={sector.end}
                  onChange={(e) =>
                    editSectorEnd(index, parseInt(e.target.value))
                  }
                >
                  {track.checkpoints.map((checkpoint, cpIndex) => (
                    <option key={cpIndex} value={cpIndex + 1}>
                      {cpIndex + 1}. {checkpoint.name}
                    </option>
                  ))}
                </select>
              ),
              originalIndex: index, // Store original index for deletion
            }))}
            onDelete={(row) => deleteSector(row.originalIndex)}
            isLoading={false}
          />
        </div>
      )}
      {/* </div> */}
    </>
  );
}
