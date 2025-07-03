import { useEffect, useContext, useState } from "react";
import { useParams } from "react-router-dom";
import Header_Route from "components/Header_Route/Header_Route.jsx";
import { getTrack } from "~/src/api/api.js";
import { MessageContext } from "components/FlashMessages/MessageContext.jsx";
import { AuthContext } from "components/Auth/AuthContext.jsx";
import Map from "components/Map/Map.jsx";
import { useLoading } from 'components/LoadingContext';

export default function Track({}) {
  const { id } = useParams();
  const { addMessage } = useContext(MessageContext);
  const [track, setTrack] = useState(null);
  const { user } = useContext(AuthContext);
  const { start, stop } = useLoading();

  const fetchTrack = async (id) => {
    start();
    const result = await getTrack(id);
    stop();
    if (result.status === 200) {
      setTrack(result.data);
    } else {
      addMessage({ type: "danger", text: "Error fetching track" });
    }
  };

  useEffect(() => {
    document.title = "Loading Track";
    fetchTrack(id);
  }, [id]);

  useEffect(() => {
    if (track) {
      document.title = `Track ${track.track.name}`;
    }
  }, [track]);

  let path = ["Settings", "Tracks", track ? track.track.name : "Loading..."];
  let dest = ["/settings", "/settings/tracks", `/settings/track/${id}`];

  const buttons = [];

  // Prepare map data when track is loaded
  const getMapData = () => {
    if (!track || !track.checkpoints) return { center: [0, 0], polylines: [], waypoints: [] };

    // Calculate center as average of all checkpoint positions
    const allCheckpointPoints = track.checkpoints.flatMap(checkpoint => checkpoint.points);
    const avgLat = allCheckpointPoints.reduce((sum, point) => sum + point.lat, 0) / allCheckpointPoints.length;
    const avgLon = allCheckpointPoints.reduce((sum, point) => sum + point.lon, 0) / allCheckpointPoints.length;
    const center = [avgLat, avgLon];

    // Create single waypoint with track name at center
    const waypoints = [{
      position: center,
      name: track.track.name
    }];

    // Create separate polylines for each checkpoint segment
    const polylines = track.checkpoints.map((checkpoint, index) => ({
      position: checkpoint.points.map(point => [point.lat, point.lon]),
      lineOptions: { 
        color: getCheckpointColor(checkpoint.type), 
        weight: 3 
      },
      name: checkpoint.name
    }));

    return { center, polylines, waypoints };
  };

  // Get color based on checkpoint type
  const getCheckpointColor = (type) => {
    const colors = {
      'start': '#00ff00',      // Green
      'finish': '#ff0000',     // Red
      'sector': '#0000ff',     // Blue
      'pit entrance': '#ff8800', // Orange
      'pit exit': '#ff8800'    // Orange
    };
    return colors[type] || '#800080'; // Purple for unknown types
  };

  const mapData = getMapData();

  return (
    <>
      <Header_Route path={path} dest={dest} buttons={user.permissions > 2 ? buttons : []} />
        {track ? (
            <Map
            center={mapData.center}
            polylines={mapData.polylines}
            waypoints={mapData.waypoints}
            />
        ) : (
            <div className="loading">Loading Track...</div>
        )}
    </>
  );
}
