import Table from "components/Table/Table";
import { useEffect, useState, useContext } from "react";
import { getSessions, deleteSession } from "~/src/api/api.js";
import { MessageContext } from "components/FlashMessages/MessageContext.jsx";
import { useLoading } from "components/LoadingContext";
import { add } from "date-fns";

export default function Sessions() {
  const [sessions, setSessions] = useState([]);
  const { addMessage } = useContext(MessageContext);
  const { start, stop } = useLoading();

  useEffect(() => {
    document.title = "Sessions";
    const fetchSessions = async () => {
      start();
      const response = await getSessions();
      setSessions(response.data.sessions || []); // Ensure sessions is an array
      stop();
      if (response.status !== 200 ) {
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
  let cols = [
    "id",
    "name",
    "devices",
    "track_name",
    "start_time",
    "end_time",
  ];
  const filters = {
    id: { type: "number" },
    name: { type: "text" },
    device_name: { type: "multi-select" },
    track_name: { type: "multi-select" },
    start_time: { type: "datetime" },
    end_time: { type: "datetime" },
  };

  function onDelete(row) {
    deleteSession(row.id)
      .then((response) => {
        if (response.status === 200) {
          addMessage({ type: "success", text: "Session deleted successfully" });
          setSessions(sessions.filter((session) => session.id !== row.id));
        } else {
          addMessage({ type: "danger", text: "Failed to delete session" });
        }
      })
      .catch((error) => {
        console.error("Error deleting session:", error);
        addMessage({ type: "danger", text: "Error deleting session" });
      });
  }

  function onRowClick(row) {
    window.location.href = `/sessions/${row.id}`;
  }

  return (
    <>
      <header>
        <h1>Sessions</h1>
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
