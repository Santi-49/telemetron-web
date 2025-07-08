import Table from "components/Table/Table";
import { useEffect, useState, useContext, useRef, use } from "react";
import { useParams } from "react-router-dom";
import { getSession, getTrack } from "~/src/api/api.js";
import { MessageContext } from "components/FlashMessages/MessageContext.jsx";
import Header_Route from "components/Header_Route/Header_Route.jsx";
import { useLoading } from "components/LoadingContext";
import LapTimePlot from "components/LapTimePlot/LapTimePlot.jsx";
import SpeedDistancePlot from "components/SpeedDistancePlot/SpeedDistancePlot.jsx";
import GridStackC from "components/GridStack/GridStack";
import { DataContext } from "components/DataContext.jsx";
import WrappedTable from "components/Table/index.jsx";
import WrappedLapTimePlot from "components/LapTimePlot/index.jsx";
import WrappedSpeedDistancePlot from "components/SpeedDistancePlot/index.jsx";
import WrappedMap from "components/Map/index.jsx";
import "./Session.css";
import Map from "components/Map/Map.jsx";
import {
  getMapData,
  getCheckpointColor,
  getLapColor,
} from "./Settings/track.js";
import e from "cors";

export default function Session() {
  const { id } = useParams();
  const [session, setSession] = useState(null);
  const { addMessage } = useContext(MessageContext);
  const { start, stop } = useLoading();
  const [selectedLaps, setSelectedLaps] = useState({}); // Key lap id
  const gsRef = useRef(null);
  const [visible, setVisible] = useState(true);
  const [headers, setHeaders] = useState(["#", "Lap Time", "Type"]);
  const [cols, setCols] = useState(["number", "time_delta", "type"]);
  const [data, setData] = useState([]);
  const [positionData, setPositionData] = useState([]); // For speed-distance plot
  const [activeFilters, setActiveFilters] = useState([]); // Track the active filters as array
  const [lapTypes, setLapTypes] = useState([]); // Store unique lap types
  const [track, setTrack] = useState(null);
  const [lapData, setLapData] = useState([]); // Store lap data if needed
  const [mapData, setMapData] = useState(null);

  // Define the component map for GridStack
  const COMPONENT_MAP = {
    Table: WrappedTable,
    LapTimePlot: WrappedLapTimePlot,
    SpeedDistancePlot: WrappedSpeedDistancePlot,
    Map: WrappedMap,
  };

  // Define grid options
  const [gridOptions, setGridOptions] = useState(() => {
    const savedOptions = localStorage.getItem("sessionGridOptions");
    const colums = Math.floor((window.innerWidth - 60) / 100);
    const extra = colums % 3
    return savedOptions
      ? JSON.parse(savedOptions)
      : {
          acceptWidgets: true,
          margin: 8,
          cellHeight: 60,
          staticGrid: true, // Make grid static (not draggable)
          column: colums,
          children: [
            {
              id: "SessionTable",
              h: 6,
              w: (colums-extra)*2/3,
              minW: 4,
              minH: 4,
              content: JSON.stringify({
                name: "Table",
                props: {},
              }),
            },
            {
              id: "TrackMap",
              h: 13,
              w: (colums-extra)/3 + extra,
              minW: 3,
              minH: 4,
              content: JSON.stringify({
                name: "Map",
                props: {},
              }),
            },
            {
              id: "LapTimePlot",
              h: 7,
              w: (colums-extra)*2/3,
              minW: 3,
              minH: 4,
              content: JSON.stringify({
                name: "LapTimePlot",
                props: {},
              }),
            },
            {
              id: "SpeedDistancePlot",
              h: 7,
              w: colums,
              minW: 3,
              minH: 4,
              content: JSON.stringify({
                name: "SpeedDistancePlot",
                props: {},
              }),
            },
          ],
        };
  });

  // Buttons for editing grid layout
  const [editing, setEditing] = useState(false);
  const editbtn = {
    label: "Edit Layout",
    className: "btn btn-secondary",
  };
  const savebtn = {
    label: "Save Layout",
    className: "btn btn-primary",
    onClick: () => {
      saveGridLayout();
      setEditing(false);
    },
  };
  const cancelbtn = {
    label: "Cancel",
    className: "btn btn-danger",
    onClick: () => setEditing(false),
  };
  const resetbtn = {
    label: "Reset Layout",
    className: "btn btn-outline-secondary",
    onClick: () => {
      localStorage.removeItem("sessionGridOptions");
      window.location.reload();
    },
  };

  const [layoutButtons, setLayoutButtons] = useState([editbtn]);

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
      } else {
        console.log("Fetched session:", response.data.session);
        return response.data.session;
      }
    };
    fetchSessions();
  }, []);

  useEffect(() => {
    if (session && session.track_id) {
      const fetchTrack = async (id) => {
        start();
        const result = await getTrack(id);
        if (result.status === 200) {
          setTrack(result.data);
          setMapData(getMapData(result.data));
        } else {
          addMessage({ type: "danger", text: "Error fetching track" });
        }
        stop();
      };

      fetchTrack(session.track_id);
    }
  }, [session]);

  useEffect(() => {
    if (session) {
      const sectorNames = session.sectors.map((sector) => sector.name);
      setHeaders(["#", ...sectorNames, "Lap Time", "Type"]);
      setCols(["number"].concat(sectorNames).concat(["time_delta", "type"]));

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

      const polylines = processedPositionData.laps.map((lap, index) => ({
        position: lap.positions.map((pos) => [pos.latitude, pos.longitude]),
        lineOptions: {
          color: getLapColor(lap.number),
          weight: 3,
        },
        name: "Lap: " + String(lap.number),
      }));
      setLapData(polylines);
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

  const columnRenderers = {};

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
    {
      component: (
        <div className="btn-group layout-buttons">
          {!editing ? (
            <button
              className="btn btn-secondary"
              onClick={() => {
                setEditing(true);
                setLayoutButtons([resetbtn, cancelbtn, savebtn]);
              }}
            >
              Edit Layout
            </button>
          ) : (
            <>
              <button
                className="btn btn-outline-secondary"
                onClick={() => {
                  localStorage.removeItem("sessionGridOptions");
                  window.location.reload();
                }}
              >
                Reset
              </button>
              <button
                className="btn btn-danger"
                onClick={() => {
                  setEditing(false);
                  setLayoutButtons([editbtn]);
                }}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={() => {
                  saveGridLayout();
                  setEditing(false);
                  setLayoutButtons([editbtn]);
                }}
              >
                Save
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  // Update grid options when editing changes
  useEffect(() => {
    setVisible(false);
    if (editing) {
      document.documentElement.setAttribute("data-editing", "true");
      setGridOptions((prevOptions) => {
        const newOptions = { ...prevOptions };
        newOptions.staticGrid = false;
        return newOptions;
      });
    } else {
      document.documentElement.setAttribute("data-editing", "false");
      setGridOptions((prevOptions) => {
        const newOptions = { ...prevOptions };
        newOptions.staticGrid = true;
        return newOptions;
      });
    }
    setTimeout(() => {
      setVisible(true);
    }, 1);

    return () => {
      document.documentElement.removeAttribute("data-editing");
    };
  }, [editing]);

  // Save grid options if needed
  const saveGridLayout = () => {
    if (!gsRef.current) {
      console.error("GridStack reference is not set.");
      return;
    }

    // Get the current grid layout
    const savedOptions = gsRef.current.saveOptions();

    // Merge with existing options to preserve properties like staticGrid
    const mergedOptions = {
      ...savedOptions,
      staticGrid: true, // Ensure grid becomes static again after saving
      acceptWidgets: true,
      margin: 8,
      cellHeight: 60,
      column: Math.floor((window.innerWidth - 60) / 100),
    };

    // Update state with merged options
    setGridOptions(mergedOptions);

    // Save to localStorage
    localStorage.setItem("sessionGridOptions", JSON.stringify(mergedOptions));
    console.log("Grid layout saved:", mergedOptions);
  };

  return (
    <>
      <Header_Route
        path={path}
        dest={dest}
        buttons={headerButtons}
        fixed={true}
      />
      <DataContext.Provider
        value={{
          headers: headers,
          cols: cols,
          rows: session ? session.laps : [],
          isLoading: !session,
          onRowClick: onRowClick,
          filter_types: filters,
          columnRenderers: columnRenderers,
          getRowClassName: getRowClassName,
          lapTimePlotData: data,
          speedDistancePlotData: positionData,
          mapData: mapData
            ? {
                center: mapData.center,
                polylines: [...mapData.polylines, ...lapData],
                waypoints: mapData.waypoints,
              }
            : null,
        }}
      >
        {visible && (
          <div className="grid-container">
            <GridStackC
              componentMap={COMPONENT_MAP}
              gridOptions={gridOptions}
              ref={gsRef}
            />
          </div>
        )}
      </DataContext.Provider>
    </>
  );
}
