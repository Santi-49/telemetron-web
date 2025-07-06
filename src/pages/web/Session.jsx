import Table from "components/Table/Table";
import { useEffect, useState, useContext } from "react";
import { useParams } from "react-router-dom";
import { getSession } from "~/src/api/api.js";
import { MessageContext } from "components/FlashMessages/MessageContext.jsx";
import Header_Route from "components/Header_Route/Header_Route.jsx";
import { useLoading } from "components/LoadingContext";

export default function Session() {
  const { id } = useParams();
  const [session, setSession] = useState(null);
  const { addMessage } = useContext(MessageContext);
  const { start, stop } = useLoading();

  let path = ["Sessions", session ? session.name : "Loading..."];
  let dest = ["/sessions", `/session/${id}`];

  useEffect(() => {
    document.title = "Session Details";
    const fetchSessions = async () => {
      start();
      const response = await getSession(id);
      setSession(response.data.session || null);
      console.log("Session data:", response.data.session);
      stop();
      if (response.status !== 200) {
        console.error("Failed to fetch session:", response);
        addMessage(addMessage({ type: "danger", text: "Failed to fetch session" }));
      }
    };
    fetchSessions();
  }, []);

  let headers = ["#", "Lap Time", "Type", "Comment"];
  let cols = ["number", "time_delta", "type", "comment"];
  const filters = {
    number: { type: "number"},
    type: { type: "multi-select" },
  };

  function onRowClick(row) {
    console.log(row);
  }

  return (
    <>
      <Header_Route
        path={path}
        dest={dest}
        // buttons={user.permissions > 2 ? buttons : []}
        fixed={true}
      />
      <Table
        headers={headers}
        cols={cols}
        rows={session ? session.laps : []}
        isLoading={!(session)}
        loading_length={10}
        onRowClick={onRowClick}
        filter_types={filters}
      />
    </>
  );
}
