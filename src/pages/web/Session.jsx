import Table from "components/Table/Table";
import { useEffect, useState, useContext } from "react";
import { useParams } from "react-router-dom";
import { getSession } from "~/src/api/api.js";
import { MessageContext } from "components/FlashMessages/MessageContext.jsx";
import Header_Route from "components/Header_Route/Header_Route.jsx";
import { useLoading } from "components/LoadingContext";
import LapTimePlot from "components/LapTimePlot/LapTimePlot.jsx";
import SpeedDistancePlot from "components/SpeedDistancePlot/SpeedDistancePlot.jsx";
import "./Session.css";

export default function Session() {
  const { id } = useParams();
  const [session, setSession] = useState(null);
  const { addMessage } = useContext(MessageContext);
  const { start, stop } = useLoading();
  const [selectedLaps, setSelectedLaps] = useState({}); // Key lap id
  const [headers, setHeaders] = useState([
    "#",
    "Lap Time",
    "Type",
    "Comment",
    "Show",
  ]);
  const [cols, setCols] = useState([
    "number",
    "time_delta",
    "type",
    "comment",
    "show",
  ]);
  const [data, setData] = useState([]);
  const [positionData, setPositionData] = useState([]); // For speed-distance plot
  const [activeFilters, setActiveFilters] = useState([]); // Track the active filters as array
  const [lapTypes, setLapTypes] = useState([]); // Store unique lap types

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
        addMessage(
          addMessage({ type: "danger", text: "Failed to fetch session" })
        );
      }
    };
    fetchSessions();
  }, []);

  useEffect(() => {
    if (session) {
      const sectorNames = session.sectors.map((sector) => sector.name);
      setHeaders(["#", ...sectorNames, "Lap Time", "Type", "Comment", "Show"]);
      setCols(
        ["number"]
          .concat(sectorNames)
          .concat(["time_delta", "type", "comment", "show"])
      );

      // Extract unique lap types from session data
      const uniqueTypes = [
        ...new Set(session.laps.map((lap) => lap.type)),
      ].filter(Boolean);
      setLapTypes(uniqueTypes);
      //console.log("Available lap types:", uniqueTypes);
    }
  }, [session]);

  // Helper function to convert time string to seconds
  const timeStringToSeconds = (timeString) => {
    if (!timeString) return 0;

    // Handle format like "0:08:30.493509" (H:MM:SS.microseconds)
    const parts = timeString.split(":");
    if (parts.length === 3) {
      const hours = parseInt(parts[0], 10);
      const minutes = parseInt(parts[1], 10);
      const seconds = parseFloat(parts[2]);
      return hours * 3600 + minutes * 60 + seconds;
    }

    // Handle format like "30.493509" (seconds only)
    return parseFloat(timeString) || 0;
  };

  useEffect(() => {
    if (selectedLaps && session) {
      const laps = session.laps.filter((lap) => selectedLaps[lap.id]);

      // Convert time_delta from string to seconds for the plot
      const processedLaps = laps.map((lap) => ({
        ...lap,
        time_delta: timeStringToSeconds(lap.time_delta),
      }));

      const processedData = {
        device_name: session ? session.device_name : "Loading...",
        laps: processedLaps,
      };
      setData([processedData]);

      // Process position data for the speed-distance plot
      const processedPositionData = {
        device_name: session ? session.device_name : "Loading...",
        laps: laps,
      };
      setPositionData([processedPositionData]);
    }
  }, [selectedLaps]);

  const filters = {
    number: { type: "number" },
    type: { type: "multi-select" },
  };

  function onRowClick(row) {
    //console.log(row);
    // Toggle selection state
    setSelectedLaps((prev) => ({
      ...prev,
      [row.id]: !prev[row.id],
    }));
  }

  function renderShowColumn(row) {
    return selectedLaps[row.id] ? "✓" : "";
  }

  const columnRenderers = {
    show: renderShowColumn,
  };

  function getRowClassName(row) {
    return selectedLaps[row.id] ? "selected-row" : "";
  }

  function selectAllLaps() {
    if (!session) return;

    const allSelected = {};
    session.laps.forEach((lap) => {
      allSelected[lap.id] = true;
    });
    setSelectedLaps(allSelected);
    setActiveFilters(["All"]);
  }

  function deselectAllLaps() {
    setSelectedLaps({});
    setActiveFilters([]);
  }

  function toggleLapType(type, e) {
    // Prevent dropdown from closing
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    if (!session) return;

    // Check if type is already active
    const isActive = activeFilters.includes(type);
    let newFilters;

    if (isActive) {
      // Remove the type from active filters
      newFilters = activeFilters.filter((t) => t !== type && t !== "All");
    } else {
      // Add the type to active filters, remove "All" if it's present
      newFilters = [...activeFilters.filter((t) => t !== "All"), type];
    }

    // Update active filters
    setActiveFilters(newFilters);

    // Update selected laps based on all active filters
    if (newFilters.length === 0) {
      // If no filters active, deselect all
      deselectAllLaps();
    } else {
      // Select laps that match any of the active filters
      const newSelection = {};
      session.laps.forEach((lap) => {
        if (newFilters.includes(lap.type)) {
          newSelection[lap.id] = true;
        }
      });
      setSelectedLaps(newSelection);
    }
  }

  function toggleSelectAll() {
    // Check if all laps are currently selected
    if (session) {
      const allLapsCount = session.laps.length;
      const selectedLapsCount =
        Object.values(selectedLaps).filter(Boolean).length;

      if (selectedLapsCount === allLapsCount) {
        deselectAllLaps();
      } else {
        selectAllLaps();
      }
    }
  }

  const headerButtons = [
    {
      component: (
        <div className="btn-group">
          <button
            type="button"
            className="btn btn-primary dropdown-toggle dropdown-toggle-split"
            data-bs-toggle="dropdown"
            aria-expanded="false"
          >
            <span className="visually-hidden">Toggle Dropdown</span>
          </button>
          <ul className="dropdown-menu" data-bs-auto-close="false">
            {lapTypes.map((type) => (
              <li key={type}>
                <button
                  className={`dropdown-item ${
                    activeFilters.includes(type) ? "active" : ""
                  }`}
                  onClick={(e) => toggleLapType(type, e)}
                >
                  {type}
                </button>
              </li>
            ))}
            {lapTypes.length > 0 && (
              <>
                <li>
                  <hr className="dropdown-divider" />
                </li>
                <li>
                  <button
                    className="dropdown-item"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      deselectAllLaps();
                    }}
                  >
                    Deselect All
                  </button>
                </li>
              </>
            )}
          </ul>
          <button
            type="button"
            className={`btn btn-primary ${
              activeFilters.includes("All") ? "active" : ""
            }`}
            onClick={toggleSelectAll}
          >
            Select All
          </button>
        </div>
      ),
    },
  ];

  return (
    <>
      <Header_Route
        path={path}
        dest={dest}
        buttons={headerButtons}
        fixed={true}
      />
      <Table
        headers={headers}
        cols={cols}
        rows={session ? session.laps : []}
        isLoading={!session}
        loading_length={10}
        onRowClick={onRowClick}
        filter_types={filters}
        columnRenderers={columnRenderers}
        getRowClassName={getRowClassName}
      />
      <div className="plots-container">
        <div className="plot-section">
          <h3>Lap Time Analysis</h3>
          <LapTimePlot data={data} />
        </div>

        <div className="plot-section">
          <h3>Speed vs Distance Analysis</h3>
          <SpeedDistancePlot data={positionData} />
        </div>
      </div>
    </>
  );
}
