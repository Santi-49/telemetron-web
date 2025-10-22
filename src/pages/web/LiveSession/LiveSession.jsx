import Table from "components/Table/Table";
import { useEffect, useState, useContext, useRef, use } from "react";
import { useParams } from "react-router-dom";
import {
  getLiveSession,
  getTrack,
  connectStream,
  deleteLiveSession,
  putLiveSession,
} from "~/src/api/api.js";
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
import WrappedLiveFeatures from "components/LiveFeatures/index.jsx";
import "../Session.css";
import Map from "components/Map/Map.jsx";
import {
  getMapData,
  getCheckpointColor,
  getLapColor,
} from "../Settings/track.js";
import e from "cors";
import { add } from "date-fns";
import { set } from "nprogress";
import weatherCodes from "./weather_codes.json";
import { getWeather, updateSession } from "./live.js";
import { useAuth } from "components/Auth/AuthContext.jsx";
import { info } from "autoprefixer";

/**
 * Converts a wind direction from degrees to a cardinal direction (e.g., N, NE, SW).
 * @param {number} degrees - The wind direction in degrees (0-360).
 * @returns {string} The corresponding 2-letter cardinal direction, or an empty string if the input is invalid.
 */
const getCardinalDirection = (degrees) => {
  if (degrees === undefined || degrees === null) return "";

  // Define the cardinal directions (only 2-letter directions)
  const directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];

  // Calculate the index into the directions array
  // Each direction covers 45 degrees (360 / 8)
  const index = Math.round((degrees % 360) / 45) % 8;

  return directions[index];
};

/**
 * Retrieves the weather icon image path and a textual description for a given WMO weather code.
 * It accounts for whether it is day or night to provide the correct icon.
 *
 * @param {number} weathercode - The WMO weather code.
 * @param {boolean} isDay - A boolean indicating if it is currently daytime.
 * @returns {{image: string, description: string}|undefined} An object containing the image URL and description, or undefined if no match is found.
 */
function getWeatherInfo(weathercode, isDay) {
  if (weathercode === undefined || weathercode === null) {
    return {
      image: "ima/weather_icons/01d@2x.png",
      description: "Clear",
    };
  }

  const timeOfDay = isDay ? "day" : "night";

  // Convert weathercode to string for lookup
  const code = weathercode.toString();

  // Try to get exact match first
  if (weatherCodes[code]) {
    return {
      image: weatherCodes[code][timeOfDay].image,
      description: weatherCodes[code][timeOfDay].description,
    };
  }

  // If no exact match, find the closest match
  // For WMO codes that might not be directly in our json
  const availableCodes = Object.keys(weatherCodes)
    .map(Number)
    .sort((a, b) => a - b);

  // Find the closest code less than or equal to our code
  for (let i = availableCodes.length - 1; i >= 0; i--) {
    if (availableCodes[i] <= weathercode) {
      const closestCode = availableCodes[i].toString();
      return {
        image: weatherCodes[closestCode][timeOfDay].image,
        description: weatherCodes[closestCode][timeOfDay].description,
      };
    }
  }

  // Default weather info if no code found
  return;
}

/**
 * Converts a time string in various formats (H:MM:SS.ms, MM:SS.ms, or SS.ms) into a total number of seconds.
 * @param {string} timeString - The time string to convert.
 * @returns {number} The total time in seconds.
 */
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

  // Handle format like "08:30.493509" (MM:SS.microseconds)
  if (parts.length === 2) {
    const minutes = parseInt(parts[0], 10);
    const seconds = parseFloat(parts[1]);
    return minutes * 60 + seconds;
  }

  // Handle format like "30.493509" (seconds only)
  return parseFloat(timeString) || 0;
};

/**
 * Calculates the best overall and personal best times for laps and sectors from a session object.
 *
 * @param {object} session - The session object containing laps and sector information.
 * @returns {{sector: {overall: object, personal: object}, lap: {overall: number|null, personal: object}}} An object containing the best times.
 *          - `sector.overall`: An object mapping sector names to the fastest time for that sector across all devices.
 *          - `sector.personal`: An object mapping device IDs to their personal best times for each sector.
 *          - `lap.overall`: The single fastest complete lap time across all devices.
 *          - `lap.personal`: An object mapping device IDs to their personal best complete lap time.
 */
function getBestTimes(session) {
  if (!session || !session.laps) return { sector: {}, lap: {} };
  const sectorBest = {}; // overall best per sector
  const sectorPersonalBest = {}; // device personal best per sector
  const lapBest = { overall: null, personal: {} };
  const laps = Object.values(session.laps);
  // Only consider laps with type === "Complete" for lap time bests
  const completeLaps = laps.filter((lap) => lap.type === "Complete");
  // Find overall best sector times
  session.sectors.forEach((sector, idx) => {
    const sectorName = sector.name;
    sectorBest[sectorName] = Math.min(
      ...laps.map((lap) =>
        lap[sectorName] ? timeStringToSeconds(lap[sectorName]) : Infinity
      )
    );
  });
  // Find personal best sector times per device
  laps.forEach((lap) => {
    if (!lap.device_id) return;
    if (!sectorPersonalBest[lap.device_id])
      sectorPersonalBest[lap.device_id] = {};
    session.sectors.forEach((sector, idx) => {
      const sectorName = sector.name;
      const val = lap[sectorName]
        ? timeStringToSeconds(lap[sectorName])
        : Infinity;
      if (
        sectorPersonalBest[lap.device_id][sectorName] === undefined ||
        val < sectorPersonalBest[lap.device_id][sectorName]
      ) {
        sectorPersonalBest[lap.device_id][sectorName] = val;
      }
    });
    // Lap time (only for complete laps)
    if (lap.type === "Complete") {
      const lapTime = lap.time_delta
        ? timeStringToSeconds(lap.time_delta)
        : Infinity;
      if (
        lapBest.personal[lap.device_id] === undefined ||
        lapTime < lapBest.personal[lap.device_id]
      ) {
        lapBest.personal[lap.device_id] = lapTime;
      }
    }
  });
  // Overall best lap time (only for complete laps)
  lapBest.overall = Math.min(
    ...completeLaps.map((lap) =>
      lap.time_delta ? timeStringToSeconds(lap.time_delta) : Infinity
    )
  );
  return {
    sector: { overall: sectorBest, personal: sectorPersonalBest },
    lap: lapBest,
  };
}

/**
 * The main dashboard page for viewing a live telemetry session.
 * This component establishes a connection to a real-time data stream and dynamically
 * updates the UI with live data. It features a customizable GridStack layout that
 * includes a table of laps, various plots (lap time, speed vs. distance), an
 * interactive map, and live feature widgets (e.g., weather, speed).
 *
 * The component handles different states, such as waiting for a scheduled session to start,
 * displaying live data, and providing administrative controls for managing the session.
 * It also calculates and highlights best lap and sector times in real-time.
 *
 * @returns {React.ReactElement} The LiveSession dashboard component.
 */
export default function LiveSession() {
  const [session, setSession] = useState(null);
  const { addMessage } = useContext(MessageContext);
  const { start, stop } = useLoading();
  const [disconnect, setDisconnect] = useState(null);

  useEffect(() => {
    // If there is a session and not already connected, connect to SSE
    if (session && !disconnect) {
      console.log("Connecting to live stream...");
      const disc = connectStream(
        updateSession,
        setSession,
        session,
        addMessage,
        setLiveData
      );
      setDisconnect(() => disc);
      // return () => {
      //   disc();
      //   setDisconnect(null);
      // };
    }
  }, [session]);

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
  const [activeLap, setActiveLap] = useState([]); // Store active lap polyline if needed
  const [activePosition, setActivePosition] = useState([]); // Store active position waypoint if needed
  const [mapData, setMapData] = useState(null);
  const [scheduled, setScheduled] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(new Date()); // Track when the data was last checked
  const [liveData, setLiveData] = useState({
    temperature: "--",
    windspeed: "--",
    windDirection: 0,
    weathercode: 0,
    is_day: 1,
  }); // Store live data if needed
  const { user } = useAuth();
  const [nextCheckIn, setNextCheckIn] = useState(60);
  const [showAdminControls, setShowAdminControls] = useState(false);

  useEffect(() => {
    if (session && !track) {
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
      console.log("User: ", user);
    }
  }, [session, track]);

  // Define the component map for GridStack
  const COMPONENT_MAP = {
    Table: WrappedTable,
    LapTimePlot: WrappedLapTimePlot,
    SpeedDistancePlot: WrappedSpeedDistancePlot,
    Map: WrappedMap,
    LiveFeatures: WrappedLiveFeatures,
  };

  // Set up auto-reload timer when scheduled time is reached
  useEffect(() => {
    let timerId = null;
    let checkSessionTimerId = null;

    const checkForLiveSession = async () => {
      console.log("Checking for live session...");
      const response = await getLiveSession();
      // Update the last check timestamp
      setLastUpdate(new Date());

      if (response.data.session) {
        console.log("Live session found! Updating...");
        setSession(response.data.session);

        // Clear the interval once we have a session
        if (checkSessionTimerId) {
          clearInterval(checkSessionTimerId);
          checkSessionTimerId = null;
        }
        setScheduled(null); // Clear scheduled time if session is live
      }
    };

    if (scheduled && !session) {
      console.log("Session is scheduled for: ", scheduled);
      const scheduledTime = new Date(scheduled).getTime();
      console.log("Scheduled time:", scheduledTime);
      const currentTime = new Date().getTime();
      const timeUntilScheduled = scheduledTime - currentTime;

      if (timeUntilScheduled > 0) {
        console.log(
          `Session scheduled in ${Math.floor(
            timeUntilScheduled / 60000
          )} minutes. Will check automatically.`
        );
        addMessage({
          type: "info",
          text: `Page will automatically update when the scheduled session starts.`,
        });

        // Set timer to start checking when scheduled time is reached
        timerId = setTimeout(() => {
          console.log("Scheduled time reached. Starting periodic checks...");
          // Immediately check once
          checkForLiveSession();
          // Then set up interval to check every minute
          checkSessionTimerId = setInterval(checkForLiveSession, 60000);
        }, timeUntilScheduled);
      } else {
        // If scheduled time has already passed, start checking immediately
        console.log(
          "Scheduled time has already passed. Starting periodic checks immediately..."
        );
        checkForLiveSession();
        checkSessionTimerId = setInterval(checkForLiveSession, 60000);
      }
    }

    // Clean up timers on component unmount
    return () => {
      if (timerId) {
        clearTimeout(timerId);
      }
      if (checkSessionTimerId) {
        clearInterval(checkSessionTimerId);
      }
    };
  }, [scheduled, session]);

  // Update the countdown timer every second
  useEffect(() => {
    let countdownTimer = null;

    if (scheduled && !session) {
      setNextCheckIn(new Date(scheduled).getTime() - new Date().getTime());
      countdownTimer = setInterval(() => {
        setNextCheckIn((prev) => {
          if (prev <= 1) {
            return 60; // Reset to 60 when we reach 0
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (countdownTimer) {
        clearInterval(countdownTimer);
      }
    };
  }, [scheduled, session]);

  // Reset the countdown when a check is performed
  useEffect(() => {
    setNextCheckIn(60);
  }, [lastUpdate]);

  // Define grid options
  const [gridOptions, setGridOptions] = useState(() => {
    const savedOptions = localStorage.getItem("sessionGridOptions");
    const colums = Math.floor((window.innerWidth - 60) / 100);
    const extra = colums % 3;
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
              id: "weather",
              h: 3,
              w: 2,
              minW: 2,
              minH: 3,
              content: JSON.stringify({
                name: "LiveFeatures",
                props: {
                  id: "weather",
                },
              }),
            },
            {
              id: "temperature",
              h: 3,
              w: 2,
              minW: 2,
              minH: 3,
              content: JSON.stringify({
                name: "LiveFeatures",
                props: {
                  id: "temperature",
                },
              }),
            },
            {
              id: "wind",
              h: 3,
              w: 2,
              minW: 2,
              minH: 3,
              content: JSON.stringify({
                name: "LiveFeatures",
                props: {
                  id: "wind",
                },
              }),
            },
            {
              id: "device",
              h: 3,
              w: 2,
              minW: 2,
              minH: 3,
              content: JSON.stringify({
                name: "LiveFeatures",
                props: {
                  id: "device",
                },
              }),
            },
            {
              id: "speed",
              h: 3,
              w: 2,
              minW: 2,
              minH: 3,
              content: JSON.stringify({
                name: "LiveFeatures",
                props: {
                  id: "speed",
                },
              }),
            },
            {
              id: "n_laps",
              h: 3,
              w: 2,
              minW: 2,
              minH: 3,
              content: JSON.stringify({
                name: "LiveFeatures",
                props: {
                  id: "n_laps",
                },
              }),
            },
            {
              id: "SessionTable",
              h: 7,
              w: ((colums - extra) * 2) / 3,
              minW: 2,
              minH: 2,
              content: JSON.stringify({
                name: "Table",
                props: {},
              }),
            },
            {
              id: "TrackMap",
              h: 10,
              w: (colums - extra) / 3 + extra,
              minW: 2,
              minH: 2,
              content: JSON.stringify({
                name: "Map",
                props: {},
              }),
            },
            {
              id: "LapTimePlot",
              h: 7,
              w: colums,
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
            {
              id: "info",
              h: 3,
              w: 2,
              minW: 2,
              minH: 3,
              content: JSON.stringify({
                name: "LiveFeatures",
                props: {
                  id: "info",
                },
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

  let path = ["Live Stream"];
  let dest = ["/"];

  useEffect(() => {
    document.title = "Session Details";
    const fetchSessions = async () => {
      start();
      const response = await getLiveSession();
      setLastUpdate(new Date()); // Set initial last update time
      setSession(response.data.session || null);

      // Check for weather data in the response
      if (response.data.weather) {
        setLiveData({
          temperature: response.data.weather.temperature || "--",
          windspeed: response.data.weather.windspeed || "--",
          windDirection: response.data.weather.wind_direction || 0,
          weathercode: response.data.weather.weathercode || 0,
          is_day: response.data.weather.is_day ?? 1,
        });
      }

      console.log("Session data:", response.data.session);
      stop();
      if (response && response.status === 201) {
        console.warn("No live session currently active");
        addMessage({
          type: "warning",
          text: "No live session currently active",
        });
        if (response.data && response.data.scheduled) {
          setScheduled(response.data.scheduled);
          addMessage({
            type: "info",
            text: `Next session scheduled for ${new Date(
              response.data.scheduled
            ).toLocaleString()}`,
          });
        }
      } else if (response.status > 210) {
        console.error("Failed to fetch session:", response);
        addMessage({
          type: "danger",
          text: "Failed to fetch live session",
        });
      } else {
        console.log("Fetched session:", response.data.session);
        return response.data.session;
      }
    };
    fetchSessions();
  }, []);

  useEffect(() => {
    if (session && track && track.points && track.points.length > 0) {
      // Initial weather update
      if (track.points[0].lat && track.points[0].lon) {
        getWeather(track.points[0].lat, track.points[0].lon, setLiveData);
      } else {
        console.warn(
          "Track points do not have valid latitude/longitude for weather data."
        );
        console.log(track);
      }

      // Set up interval for weather updates every 30 seconds
      const weatherInterval = setInterval(() => {
        if (track.points[0].lat && track.points[0].lon) {
          console.log("Updating weather data...");
          getWeather(track.points[0].lat, track.points[0].lon, setLiveData);
        }
      }, 900000); // 15 minutes

      // Clean up interval on unmount or when session/track changes
      return () => {
        clearInterval(weatherInterval);
      };
    }
  }, [track]); // Depend on session and track

  useEffect(() => {
    if (session) {
      const sectorNames = session.sectors.map((sector) => sector.name);
      setHeaders(["#", ...sectorNames, "Lap Time", "Time Diff", "Type"]);
      setCols(
        ["number"]
          .concat(sectorNames)
          .concat(["time_delta", "prev_lap_diff", "type"])
      );

      // Extract unique lap types from session data
      const uniqueTypes = [
        ...new Set(Object.values(session.laps).map((lap) => lap.type)),
      ].filter(Boolean);
      setLapTypes(uniqueTypes);
      //console.log("Available lap types:", uniqueTypes);
    }
  }, [session]);

  useEffect(() => {
    if (selectedLaps && session) {
      // Filter the laps based on selection status being true
      const laps = Object.values(session.laps).filter(
        (lap) => selectedLaps[lap.id] === true
      );

      // Convert time_delta from string to seconds for the plot
      const processedLaps = laps.map((lap) => ({
        ...lap,
        time_delta: timeStringToSeconds(lap.time_delta),
        // Add prev_lap_diff property for consistent data structure
        prev_lap_diff: lap.type === "Complete" ? null : "-", // Will be calculated by the renderer
      }));

      const processedData = {
        devices: session.devices || {},
        laps: processedLaps,
      };
      setData(processedData);

      // Process position data for the speed-distance plot
      const processedPositionData = {
        devices: session.devices || {},
        laps: laps,
      };
      setPositionData(processedPositionData);

      const polylines = processedPositionData.laps.map((lap, index) => ({
        position: lap.positions.map((pos) => [pos.latitude, pos.longitude]),
        lineOptions: {
          color: getLapColor(lap.number),
          weight: 3,
        },
        name: "Lap: " + String(lap.number),
      }));

      setLapData(polylines);

      if (session.activeLapId) {
        const a_lap = session.laps[session.activeLapId];
        const polyline = {
          position: a_lap.positions.map((pos) => [pos.latitude, pos.longitude]),
          lineOptions: {
            color: "#ff0000",
            weight: 2,
            opacity: 0.8,
          },
        };
        setActiveLap([polyline]);
      }

      if (session.activePosition) {
        const waypoint = {
          position: [
            session.activePosition.latitude,
            session.activePosition.longitude,
          ],
          name: session.activeDevice.name,
          speed: session.activePosition.speed,
        };
        setActivePosition([waypoint]);
        console.log("Active position set:", waypoint);
      }
    }
  }, [selectedLaps, session]);

  const filters = {
    number: { type: "number" },
    type: { type: "multi-select" },
  };

  function onRowClick(row) {
    //console.log(row);
    // Toggle selection state with explicit boolean values
    setSelectedLaps((prev) => ({
      ...prev,
      [row.id]: prev[row.id] === true ? false : true,
    }));
  }

  const bestTimes = session ? getBestTimes(session) : null;

  const columnRenderers = {
    // Renderer for the previous lap time difference column
    prev_lap_diff: (row) => {
      // Only calculate for "Complete" laps
      if (row.type !== "Complete") {
        return "-";
      }

      if (!session) return "-";

      // Get all complete laps sorted by number
      const completeLaps = Object.values(session.laps)
        .filter((lap) => lap.type === "Complete")
        .sort((a, b) => a.number - b.number);

      // Find the current lap's index in the sorted complete laps
      const currentIndex = completeLaps.findIndex((lap) => lap.id === row.id);

      // If this is the first complete lap, return +0.000s in green
      if (currentIndex <= 0) {
        return <span className="time-diff-faster">+0.000s</span>;
      }

      // Get the previous complete lap
      const prevLap = completeLaps[currentIndex - 1];

      // Calculate time difference in seconds
      const currentTime = timeStringToSeconds(row.time_delta);
      const prevTime = timeStringToSeconds(prevLap.time_delta);
      const diff = currentTime - prevTime;

      // Format the difference
      const sign = diff >= 0 ? "+" : "-";
      const absDiff = Math.abs(diff);
      const formattedDiff = absDiff.toFixed(3);

      // Use CSS classes for styling
      const className =
        diff < 0 ? "time-diff-faster" : diff > 0 ? "time-diff-slower" : "";

      return (
        <span className={className}>
          {sign}
          {formattedDiff}s
        </span>
      );
    },
    // Sector columns
    ...(session &&
      session.sectors.reduce((acc, sector) => {
        acc[sector.name] = (row) => {
          const val = row[sector.name];
          if (!val) return "-";
          const time = timeStringToSeconds(val);
          const deviceId = row.device_id;
          let style = {};
          // Overall best
          if (bestTimes && time === bestTimes.sector.overall[sector.name]) {
            style = { color: "purple", fontWeight: "bold" };
          } else if (
            bestTimes &&
            bestTimes.sector.personal[deviceId] &&
            time === bestTimes.sector.personal[deviceId][sector.name]
          ) {
            style = { color: "green", fontWeight: "bold" };
          }
          return <span style={style}>{val}</span>;
        };
        return acc;
      }, {})),
    // Lap time column
    time_delta: (row) => {
      const val = row.time_delta;
      if (!val) return "-";
      const time = typeof val === "number" ? val : timeStringToSeconds(val);
      const deviceId = row.device_id;
      let style = {};
      // Only color if row.type === "Complete"
      if (row.type === "Complete") {
        if (bestTimes && time === bestTimes.lap.overall) {
          style = { color: "purple", fontWeight: "bold" };
        } else if (bestTimes && bestTimes.lap.personal[deviceId] === time) {
          style = { color: "green", fontWeight: "bold" };
        }
      }
      return (
        <span style={style}>
          {typeof val === "number" ? val.toFixed(3) : val}
        </span>
      );
    },
  };

  function getRowClassName(row) {
    return selectedLaps[row.id] === true ? "selected-row" : "";
  }

  function selectAllLaps() {
    if (!session) return;

    const allSelected = {};
    Object.values(session.laps).forEach((lap) => {
      allSelected[lap.id] = true;
    });
    setSelectedLaps(allSelected);
    setActiveFilters(["All"]);
  }

  function deselectAllLaps() {
    if (!session) {
      setSelectedLaps({});
    } else {
      // Explicitly set all lap IDs to false for more efficient updates
      const allDeselected = {};
      Object.keys(session.laps).forEach((lapId) => {
        allDeselected[lapId] = false;
      });
      setSelectedLaps(allDeselected);
    }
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
      Object.values(session.laps).forEach((lap) => {
        if (newFilters.includes(lap.type)) {
          newSelection[lap.id] = true;
        } else {
          newSelection[lap.id] = false;
        }
      });
      setSelectedLaps(newSelection);
    }
  }

  function toggleSelectAll() {
    // Check if all laps are currently selected
    if (session) {
      const allLapsCount = Object.keys(session.laps).length;
      const selectedLapsCount = Object.entries(selectedLaps).filter(
        ([id, isSelected]) => isSelected === true
      ).length;

      if (selectedLapsCount === allLapsCount) {
        deselectAllLaps();
      } else {
        selectAllLaps();
      }
    }
  }

  // Handler for PUT requests to live_session endpoint
  async function handleLiveSessionUpdate(payload) {
    start();
    try {
      const response = await putLiveSession(payload);
      if (response.status === 200) {
        addMessage({ type: "success", text: "Session updated successfully" });
      } else {
        addMessage({ type: "danger", text: "Failed to update session" });
      }
    } catch (err) {
      addMessage({ type: "danger", text: "Error updating session" });
    }
    stop();
  }

  // UI for admin controls (permissions >= 4)
  const adminControls =
    user && user.permissions >= 4 && showAdminControls
      ? [
          {
            component: (
              <div
                className="admin-controls card p-2 mb-2"
                style={{ minWidth: 300 }}
              >
                <h5>Admin Controls</h5>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const form = e.target;
                    const n_laps = form.n_laps.value;
                    if (n_laps)
                      await handleLiveSessionUpdate({ n_laps: Number(n_laps) });
                  }}
                  className="mb-2"
                >
                  <label>Set # Laps: </label>
                  <input
                    type="number"
                    name="n_laps"
                    min="1"
                    className="form-control d-inline-block w-50 mx-2"
                  />
                  <button type="submit" className="btn btn-sm btn-primary">
                    Update
                  </button>
                </form>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const form = e.target;
                    const message = form.message.value;
                    const type = form.type.value;
                    if (message && type)
                      await handleLiveSessionUpdate({ message, type });
                  }}
                  className="mb-2"
                >
                  <label>Send Message: </label>
                  <input
                    type="text"
                    name="message"
                    placeholder="Message"
                    className="form-control d-inline-block w-50 mx-2"
                  />
                  <select
                    name="type"
                    className="form-select d-inline-block w-25 mx-2"
                  >
                    <option value="info">Info</option>
                    <option value="warning">Warning</option>
                    <option value="danger">Danger</option>
                  </select>
                  <button type="submit" className="btn btn-sm btn-primary">
                    Send
                  </button>
                </form>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const form = e.target;
                    const info = form.info.value;
                    if (info) await handleLiveSessionUpdate({ info });
                  }}
                >
                  <label>Set Info: </label>
                  <input
                    type="text"
                    name="info"
                    placeholder="Info string"
                    className="form-control d-inline-block w-50 mx-2"
                  />
                  <button type="submit" className="btn btn-sm btn-primary">
                    Update
                  </button>
                </form>
              </div>
            ),
          },
        ]
      : [];

  const headerButtons = [
    ...adminControls,
    // Add a refresh button when no session is active but scheduled time has passed
    ...(!session && scheduled && new Date(scheduled) < new Date()
      ? [
          {
            component: (
              <button
                className="btn btn-primary"
                onClick={async () => {
                  const response = await getLiveSession();
                  setLastUpdate(new Date());
                  if (response.data.session) {
                    setSession(response.data.session);
                    setScheduled(null);
                  }
                }}
              >
                Refresh
              </button>
            ),
          },
        ]
      : []),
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
    ...(user && user.permissions > 2
      ? [
          {
            component: (
              <button
                className="btn btn-danger ms-2"
                onClick={async () => {
                  const response = await deleteLiveSession();
                  if (response.status === 200) {
                    addMessage({
                      type: "success",
                      text: "Live session deleted",
                    });
                    setSession(null);
                  } else {
                    addMessage({
                      type: "danger",
                      text: "Error deleting live session",
                    });
                  }
                }}
              >
                Stop Live Session
              </button>
            ),
          },
        ]
      : []),
    ...(user && user.permissions > 3
      ? [
          {
            component: (
              <button
                className="btn btn-secondary ms-2"
                onClick={async () => {
                  setShowAdminControls((prev) => !prev);
                }}
              >
                S/H Controls
              </button>
            ),
          },
        ]
      : []),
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

  if (!session) {
    return (
      <>
        <div className="empty">
          {scheduled && new Date(scheduled) < new Date() ? (
            <h2>Live is about to start</h2>
          ) : (
            <h2>No live session currently active</h2>
          )}
          {scheduled ? (
            <div>
              {new Date(scheduled) < new Date() ? (
                <div>
                  <p>
                    Auto-checking for live sessions | Next check in{" "}
                    {nextCheckIn}s
                  </p>
                  <button
                    className="btn btn-sm btn-outline-primary mt-2"
                    style={{ position: "absolute", top: "20px", right: "20px" }}
                    onClick={async () => {
                      const response = await getLiveSession();
                      setLastUpdate(new Date());
                      if (response.data.session) {
                        setSession(response.data.session);

                        // Update weather data if available
                        if (response.data.weather) {
                          setLiveData({
                            temperature:
                              response.data.weather.temperature || "--",
                            windspeed: response.data.weather.windspeed || "--",
                            windDirection:
                              response.data.weather.wind_direction || 0,
                            weathercode: response.data.weather.weathercode || 0,
                            is_day: response.data.weather.is_day ?? 1,
                          });
                        }

                        setScheduled(null);
                      }
                    }}
                  >
                    Check Now
                  </button>
                </div>
              ) : (
                <p>
                  Next session scheduled for{" "}
                  {new Date(scheduled).toLocaleString()}
                </p>
              )}
            </div>
          ) : (
            <p>Check back later for active sessions</p>
          )}
        </div>
      </>
    );
  }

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
          rows: session ? Object.values(session.laps) : [],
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
                polylines: [...mapData.polylines, ...lapData, ...activeLap],
                waypoints: [...mapData.waypoints, ...activePosition],
              }
            : null,
          livefeature: {
            weather: {
              component: (() => {
                const weatherInfo = getWeatherInfo(
                  liveData.weathercode || 0,
                  liveData.is_day === 1
                );
                return (
                  weatherInfo && (
                    <img
                      src={weatherInfo.image}
                      alt={weatherInfo.description}
                    />
                  )
                );
              })(),
              title: (() => {
                const weatherInfo = getWeatherInfo(
                  liveData.weathercode || 0,
                  liveData.is_day === 1
                );
                return `Weather - ${weatherInfo.description || "Unknown"}`;
              })(),
              fontSize: "0.9rem",
            },
            temperature: {
              component: (
                <span style={{ fontSize: "2rem" }}>
                  {liveData.temperature}°C
                </span>
              ),
              title: "Temperature",
              fontSize: "0.9rem",
            },
            wind: {
              component: (
                <span style={{ fontSize: "1.5rem" }}>
                  {liveData.windspeed} km/h{" "}
                  {getCardinalDirection(liveData.windDirection)}
                </span>
              ),
              title: "Wind",
            },
            device: {
              component: (
                <span style={{ fontSize: "1.5rem" }}>
                  {session.activeDevice?.name || "Unknown Device"}
                </span>
              ),
              title: "Device",
            },
            n_laps: {
              component: (
                <span style={{ fontSize: "1.5rem" }}>
                  {typeof session.n_laps === "number"
                    ? `${session.n_laps} laps`
                    : "No data"}
                </span>
              ),
              title: "# Laps",
            },
            info: {
              component: (
                <span style={{ fontSize: "1.5rem" }}>
                  {liveData.info || "No info available"}
                </span>
              ),
              title: "Info",
            },
            speed: {
              component: (
                <span style={{ fontSize: "1.5rem" }}>
                  {activePosition && activePosition[0]?.speed !== undefined
                    ? Number(activePosition[0].speed).toFixed(2)
                    : "No data"}{" "}
                  km/h
                </span>
              ),
              title: "Speed",
            },
          },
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
