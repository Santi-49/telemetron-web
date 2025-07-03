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
  const { user } = useContext(AuthContext);
  const { start, stop } = useLoading();

  useEffect(() => {
    document.title = `New Track`;
  }, []);

  useEffect(() => {
    // Prepare map data when track is updated
    if (track) {
      const checkpointLines = getLines(track);
      // Combine checkpoint lines with GPX track lines
      setLines([...gpxTrackLines, ...checkpointLines]);
    }
  }, [track, gpxTrackLines]);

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

  const buttons = gpxFile
    ? [uploadGPX, clearGPX, Create_Track]
    : [uploadGPX, Create_Track];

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

  return (
    <>
      <Header_Route
        path={path}
        dest={dest}
        buttons={user.permissions > 2 ? buttons : []}
      />
      <div className="track-container">
        <Map center={center} polylines={lines} waypoints={[]} />
      </div>
    </>
  );
}
