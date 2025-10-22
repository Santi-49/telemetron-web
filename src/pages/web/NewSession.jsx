import { useState, useEffect, useContext } from "react";
import {
  getDevices,
  getTracks,
  createSession,
  createLiveSession,
} from "~/src/api/api.js";
import { MessageContext } from "components/FlashMessages/MessageContext.jsx";
import { useLoading } from "components/LoadingContext";
import { is } from "date-fns/locale";
import { useNavigate } from "react-router-dom";

/**
 * A page component for creating a new telemetry session.
 * It provides a form where users can name a session, select one or more devices,
 * choose a track, and specify a time range. The component also supports creating
 * a "live" session, which starts immediately. It fetches necessary data like
 * devices and tracks from the API and handles the form submission to create
 * the session via the backend.
 *
 * @returns {React.ReactElement} The New Session page component.
 */
export default function NewSession() {
  const [devices, setDevices] = useState([]);
  const [tracks, setTracks] = useState([]);
  const [form, setForm] = useState({
    deviceIds: [],
    trackId: "",
    sessionName: "",
    from: "",
    to: "",
  });
  const [isLive, setIsLive] = useState(false);
  const { addMessage } = useContext(MessageContext);
  const { start, stop } = useLoading();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "New Session";
    async function fetchData() {
      start();
      const devicesRes = await getDevices();
      const tracksRes = await getTracks();
      setDevices(devicesRes.data.devices || []);
      setTracks(tracksRes.data.tracks || []);
      stop();
    }
    fetchData();
  }, []);

  function handleChange(e) {
    const { name, value, type, selectedOptions } = e.target;
    if (type === "select-multiple") {
      setForm({
        ...form,
        [name]: Array.from(selectedOptions, (opt) => opt.value),
      });
    } else {
      setForm({ ...form, [name]: value });
    }
  }

  function handleLiveChange(e) {
    setIsLive(e.target.checked);
    if (e.target.checked) {
      setForm({ ...form, from: "", to: "" });
    }
  }

  function parseLocalDateTime(str) {
    // Expecting format: dd/mm/yyyy hh:mm
    const match = str.match(/^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2})$/);
    if (!match) return null;
    const [_, day, month, year, hour, minute] = match;
    // Create local Date object
    const date = new Date(
      Number(year),
      Number(month) - 1,
      Number(day),
      Number(hour),
      Number(minute)
    );
    return date;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    // Convert local datetime input to UTC ISO 8601 format (YYYY-MM-DDTHH:mm:ssZ)
    function localToUTCISO(dateStr) {
      if (!dateStr) return "";
      const date = parseLocalDateTime(dateStr);
      if (!date || isNaN(date.getTime())) return "";
      // Convert to UTC ISO string, remove milliseconds
      return date.toISOString().replace(/\.\d{3}Z$/, "Z");
    }
    const fromIso = localToUTCISO(form.from);
    const toIso = localToUTCISO(form.to);
    const isoRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
    if (!isoRegex.test(fromIso) && (form.from || !isLive)) {
      addMessage({
        type: "danger",
        text: "Invalid start date format. Use dd/mm/yyyy hh:mm",
      });
      return;
    }
    if (!isoRegex.test(toIso) && !isLive) {
      addMessage({
        type: "danger",
        text: "Invalid end date format. Use dd/mm/yyyy hh:mm",
      });
      return;
    }
    start();
    let response;
    if (isLive) {
      response = await createLiveSession({
        deviceIds: form.deviceIds,
        trackId: form.trackId,
        sessionName: form.sessionName,
        ...(fromIso ? { from: fromIso } : {}),
      });
    } else {
      response = await createSession({
        deviceIds: form.deviceIds,
        trackId: form.trackId,
        sessionName: form.sessionName,
        from: fromIso,
        to: toIso,
      });
    }
    if (response.status === 201) {
      addMessage({
        type: "success",
        text: isLive
          ? "Live session created successfully"
          : "Session created successfully",
      });
      navigate("/sessions");
    } else {
      addMessage({
        type: "danger",
        text: isLive
          ? "Failed to create live session"
          : "Failed to create session",
      });
    }
    stop();
  }

  return (
    <>
      <header className="">
        <h1>Create New Session</h1>
      </header>
      <div className="container mt-5">
        <form className="p-4" onSubmit={(e) => handleSubmit(e)}>
          <div className="mb-3">
            <label className="form-label">Session Name:</label>
            <input
              type="text"
              name="sessionName"
              value={form.sessionName}
              onChange={(e) => handleChange(e)}
              required
              className="form-control"
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Devices:</label>
            <select
              name="deviceIds"
              multiple
              value={form.deviceIds}
              onChange={(e) => handleChange(e)}
              required
              className="form-select"
              style={{ minHeight: "100px" }}
            >
              {devices.map((device) => (
                <option key={device.id} value={device.id}>
                  {device.name || device.id}
                </option>
              ))}
            </select>
          </div>
          <div className="mb-3">
            <label className="form-label">Track:</label>
            <select
              name="trackId"
              value={form.trackId}
              onChange={(e) => handleChange(e)}
              required
              className="form-select"
            >
              <option value="">Select Track</option>
              {tracks.map((track) => (
                <option key={track.id} value={track.id}>
                  {track.name || track.id}
                </option>
              ))}
            </select>
          </div>
          <div className="mb-3 form-check">
            <input
              type="checkbox"
              className="form-check-input"
              id="liveCheckbox"
              checked={isLive}
              onChange={handleLiveChange}
            />
            <label className="form-check-label" htmlFor="liveCheckbox">
              Live
            </label>
          </div>
          <div className="mb-3">
            <label className="form-label">From (dd/mm/yyyy hh:mm):</label>
            <input
              type="text"
              name="from"
              value={form.from}
              onChange={(e) => handleChange(e)}
              required={!isLive}
              className="form-control"
              placeholder="dd/mm/yyyy hh:mm"
            />
          </div>
          <div className="mb-3">
            <label className="form-label">To (dd/mm/yyyy hh:mm):</label>
            <input
              type="text"
              name="to"
              value={form.to}
              onChange={(e) => handleChange(e)}
              required={!isLive}
              className="form-control"
              placeholder="dd/mm/yyyy hh:mm"
              disabled={isLive}
            />
          </div>
          <button type="submit" className="btn btn-primary w-100">
            Create Session
          </button>
        </form>
      </div>
    </>
  );
}
