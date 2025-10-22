import Table from "components/Table/Table";
import { useEffect, useState, useContext } from "react";
import { getSessions, deleteSession } from "~/src/api/api.js";
import { MessageContext } from "components/FlashMessages/MessageContext.jsx";
import { useLoading } from "components/LoadingContext";
import { add } from "date-fns";
import { useNavigate } from "react-router-dom";

/**
 * A page component that displays a list of all recorded telemetry sessions.
 * It fetches the sessions from the API and renders them in a filterable and sortable table.
 * Users can click on a session to view its detailed analysis, delete a session,
 * or navigate to the page for creating a new session.
 *
 * @returns {React.ReactElement} The Sessions list page component.
 */
export default function Sessions() {
  const [sessions, setSessions] = useState([]);
  const { addMessage } = useContext(MessageContext);
  const { start, stop } = useLoading();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "Sessions";
    const fetchSessions = async () => {
      start();
      const response = await getSessions();
      setSessions(response.data.sessions || []); // Ensure sessions is an array
      stop();
      if (response.status !== 200) {
        console.error("Failed to fetch sessions:", response);
        addMessage({
          type: "danger",
          text: "Failed to fetch sessions",
        });
      }
    };
    fetchSessions();
  }, []);

  let headers = ["#", "Name", "Devices", "Track", "Start Time", "End Time"];
  let cols = ["id", "name", "devices", "track_name", "start_time", "end_time"];
  const filters = {
    id: { type: "number" },
    name: { type: "text" },
    device_name: { type: "multi-select" },
    track_name: { type: "multi-select" },
    start_time: { type: "datetime" },
    end_time: { type: "datetime" },
  };

  async function onDelete(row) {
    start();
    const response = await deleteSession(row.id);
    if (response.status === 200) {
      addMessage({ type: "success", text: "Session deleted successfully" });
      setSessions(sessions.filter((session) => session.id !== row.id));
    } else {
      addMessage({ type: "danger", text: "Failed to delete session" });
    }
    const responseSessions = await getSessions();
    setSessions(responseSessions.data.sessions || []);
    stop();
  }

  function onRowClick(row) {
    navigate(`/sessions/${row.id}`);
  }

  return (
    <>
      <header>
        <h1>Sessions</h1>
        <button
          className="btn btn-primary"
          onClick={() => navigate("/session/new")}
          style={{ position: "absolute", right: "30px", top: "50px" }}
        >
          New Session
        </button>
      </header>
      <Table
        headers={headers}
        cols={cols}
        rows={sessions}
        isLoading={!sessions}
        loading_length={10}
        onRowClick={onRowClick}
        onDelete={onDelete}
        filter_types={filters}
      />
    </>
  );
}
