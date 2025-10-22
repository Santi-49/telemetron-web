import { useEffect, useContext, useState } from "react";
import Table from "components/Table/Table.jsx";
import Header_Route from "components/Header_Route/Header_Route.jsx";
import { getDevices, updateDevices } from "~/src/api/api.js";
import { MessageContext } from "components/FlashMessages/MessageContext.jsx";
import { AuthContext } from "components/Auth/AuthContext.jsx";
import PopUp from "components/PopUp/PopUp.jsx";
import { useLoading } from 'components/LoadingContext';

/**
 * A page component for managing registered devices.
 * It fetches and displays a list of devices in a table. For users with
 * sufficient permissions (level > 2), it provides an "Update" button
 * that triggers an API call to refresh or update the device list from the source.
 *
 * @returns {React.ReactElement} The Devices management page component.
 */
export default function Devices() {
  const { addMessage } = useContext(MessageContext);
  const { start, stop } = useLoading();
  const colsheader = ["id", "Name"];
  const colsdata = ["id", "name"];
  const [devices, setDevices] = useState(null);
  const { user } = useContext(AuthContext);
  const filters = {
    name: { type: "text" },
    id: { type: "number" },
  };

  const fetchDevices = async () => {
    start();
    const result = await getDevices();
    stop();
    if (result.status === 200) {
      setDevices(result.data.devices);
      if (result.data.devices.length === 0) {
        addMessage({ type: "info", text: "No devices found" });
      }
    } else {
      addMessage({ type: "danger", text: "Error fetching devices" });
    }
  };

  useEffect(() => {
    document.title = "Devices";
    fetchDevices();
  }, []);

  let path = ["Settings", "Devices"];
  let dest = ["/settings", "/settings/devices"];

  const update_btn = {
    label: "Update",
    className: "btn btn-primary",
    onClick: async (data) => {
      start();
      const result = await updateDevices(data);
      stop();
      if (result.status === 200) {
        addMessage({ type: "success", text: "Devices updated successfully" });
        fetchDevices();
      } else {
        addMessage({ type: "danger", text: "Error updating devices" });
      }
    },
  };

  const buttons = [update_btn];

  return (
    <>
      <Header_Route path={path} dest={dest} buttons={user.permissions > 2 ? buttons : []} />
      <Table
        headers={colsheader}
        cols={colsdata}
        rows={devices}
        isLoading={!(devices)}
        loading_length={10}
        filter_types={filters}
      />
    </>
  );
}
