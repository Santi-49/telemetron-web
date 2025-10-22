import { useEffect, useContext, useState } from "react";
import Table from "components/Table/Table.jsx";
import Header_Route from "components/Header_Route/Header_Route.jsx";
import { getTracks, postTrack, deleteTrack } from "~/src/api/api.js";
import { MessageContext } from "components/FlashMessages/MessageContext.jsx";
import { AuthContext } from "components/Auth/AuthContext.jsx";
import { useLoading } from 'components/LoadingContext';
import { useNavigate } from "react-router-dom";

/**
 * A page component for managing tracks.
 * It fetches and displays a list of all available tracks in a filterable table.
 * Users can click on a track to view its details or, if they have sufficient
 * permissions, delete a track or navigate to the page for creating a new track.
 *
 * @returns {React.ReactElement} The Tracks management page component.
 */
export default function Tracks() {
  const { addMessage } = useContext(MessageContext);
  const { start, stop } = useLoading();
  const colsheader = ["id", "Name", "Creation", "Location", "Time Delta"];
  const colsdata = ["id", "name", "creation", "location", "time_delta"];
  const [tracks, setTracks] = useState(null);
  const { user } = useContext(AuthContext);
  const filters = {
    name: { type: "text"},
    location: {type: "multi-select"},
    creation: { type: "datetime"},
    id: { type: "number" },
  };
  const navigate = useNavigate();

  const fetchTracks = async () => {
    start();
    const result = await getTracks();
    stop();
    if (result.status === 200) {
      setTracks(result.data.tracks);
    } else {
      addMessage({ type: "danger", text: "Error fetching tracks" });
    }
  };

  const Handle_Delete = async (track) => {
    const result = await deleteTrack(track["id"]);
    if (result.status === 200) {
      addMessage({ type: "success", text: "Track deleted" });
      fetchTracks();
    } else {
      addMessage({ type: "danger", text: "Error deleting track" });
    }
  };

  useEffect(() => {
    document.title = "Tracks";
    fetchTracks();
  }, []);

  let path = ["Settings", "Tracks"];
  let dest = ["/settings", "/settings/tracks"];

  const new_track_btn = {
    label: "New Track",
    className: "btn btn-primary",
    onClick: async (data) => {
      navigate("/settings/tracks/new");
    },
  };

  const buttons = [new_track_btn];

  return (
    <>
      <Header_Route path={path} dest={dest} buttons={user.permissions > 2 ? buttons : []} />
      <Table
        headers={colsheader}
        cols={colsdata}
        rows={tracks}
        onDelete={Handle_Delete}
        onRowClick={(row) => {
          navigate(`/settings/track/${row.id}`);
        }}
        isLoading={!(tracks)}
        loading_length={10}
        filter_types={filters}
      />
    </>
  );
}
