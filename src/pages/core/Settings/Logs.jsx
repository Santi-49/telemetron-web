import { useEffect, useContext, useState } from "react";
import Table from "components/Table/Table.jsx";
import Header_Route from "components/Header_Route/Header_Route.jsx";
import { getLogs, deleteLog, deleteAllLogs } from "~/src/api/api.js";
import { MessageContext } from "components/FlashMessages/MessageContext.jsx";
import { AuthContext } from "components/Auth/AuthContext.jsx";
import PopUp from "components/PopUp/PopUp.jsx";
import { useLoading } from 'components/LoadingContext';

/**
 * A page component for viewing and managing system logs.
 * It displays log data in a filterable and sortable table. Administrators with
 * sufficient permissions can delete individual logs or clear all logs, with a
 * confirmation popup for the latter. The component fetches log data upon
 * mounting and provides user feedback for all actions.
 *
 * @returns {React.ReactElement} The Logs page component.
 */
export default function Logs() {
  const { addMessage } = useContext(MessageContext);
  const { start, stop } = useLoading();
  const colsheader = ["id", "User Id", "Username", "Action", "Comment", "Ip", "Timestamp"];
  const colsdata = ["id", "user_id", "username", "action", "comment", "ip", "timestamp"];
  const [logs, setLogs] = useState(null);
  const { user } = useContext(AuthContext);
  const filters = {
    id: { type: "number"},
    user_id: { type: "number"},
    username: { type: "select"},
    action: { type: "multi-select"},
    ip: { type: "select"},
    timestamp: { type: "datetime"},
  };


  const fetchLogs = async () => {
    start();
    const result = await getLogs();
    stop();
    if (result.status === 200) {
      setLogs(result.data.logs);
    } else {
      addMessage({ type: "danger", text: "Error fetching logs" });
    }
  };

  useEffect(() => {
    document.title = "Logs";
    fetchLogs();
  }, []);

  const Handle_Delete = async (log) => {
    start();
    const result = await deleteLog(log["id"]);
    stop();
    if (result.status === 200) {
      addMessage({ type: "success", text: "Log deleted" });
      fetchLogs();
    } else {
      addMessage({ type: "danger", text: "Error deleting log" });
    }
  };

  const handleDeleteAll = async () => {
    start();
    const result = await deleteAllLogs();
    stop();
    if (result.status === 200) {
      addMessage({ type: "success", text: "All logs deleted" });
      fetchLogs();
    } else {
      addMessage({ type: "danger", text: "Error deleting all logs" });
    }
  };

  const [hbuttons, setHButtons] = useState([]);

  let path = ["Settings", "Logs"];
  let dest = ["/settings", "/settings/logs"];


  let delbtn = {
    component: (
      <PopUp
        key={2}
        title="Delete All Logs"
        open={false}
        width="400px"
        submitButtons={[
          {
            label: "Cancell",
            className: "btn btn-secondary",
            onClick: () => {
              console.log("Cancell clicked");
            },
          },
          {
            label: "Im Sure",
            className: "btn btn-danger",
            onClick: () => {
              console.log("Delete All clicked");
              handleDeleteAll();
            },
          },
        ]}
        openButton={
          <button
            className="btn btn-danger"
            onClick={() => console.log("opened")}
          >
            Delete All Logs
          </button>
        }
      >
        <p>This action will delete all logs. Are you sure?</p>
      </PopUp>
    ),
  };

  useEffect(() => {
    if (user.permissions > 4) {
      setHButtons([delbtn]);
    } else {
      setHButtons([]);
    }
  }, [user.permissions]);

  return (
    <>
      <Header_Route path={path} dest={dest} buttons={hbuttons} />
      <Table
        headers={colsheader}
        cols={colsdata}
        rows={logs}
        onDelete={user.permissions > 4 ? Handle_Delete : undefined}
        isLoading={!(logs)}
        loading_length={10}
        filter_types={filters}
      />
    </>
  );
}
