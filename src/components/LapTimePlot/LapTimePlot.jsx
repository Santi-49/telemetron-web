import React, { useState, useContext, useRef, useEffect, memo, use } from "react";
import CanvasJSReact from "@canvasjs/react-charts";
import { ThemeContext } from "components/ThemeContext";
import PropTypes from "prop-types";
import "./LapTimePlot.css";

/**
 * A memoized React component that renders a line chart to visualize lap times.
 * It uses CanvasJS for charting and is theme-aware. The component groups lap data by device
 * and plots each device's lap times as a separate series on the chart.
 * It displays a message if no data is available.
 *
 * @param {object} props - The component props.
 * @param {object} props.data - The data object for the plot.
 * @param {object} props.data.devices - An object mapping device IDs to device names.
 * @param {Array<object>} props.data.laps - An array of lap objects, each containing details like `device_id`, `time_delta`, and `end_time`.
 * @param {string} [props.title="Lap Time Analysis"] - The title of the chart.
 * @returns {React.ReactElement} The LapTimePlot component.
 */
const LapTimePlot = memo(({ data, title = "Lap Time Analysis" }) => {
  const chartRef = useRef(null);
  const { theme } = useContext(ThemeContext);

  // Default theme settings based on app theme
  const themeSettings = {
    dark: {
      theme: "dark2",
      backgroundColor: "transparent",
      colors: [
        "#4A90E2",
        "#E94B3C",
        "#F39C12",
        "#27AE60",
        "#9B59B6",
        "#E67E22",
        "#1ABC9C",
        "#F1C40F",
      ],
    },
    light: {
      theme: "light1",
      backgroundColor: "transparent",
      colors: [
        "#0077B6",
        "#DC3545",
        "#FD7E14",
        "#198754",
        "#6F42C1",
        "#D63384",
        "#20C997",
        "#FFC107",
      ],
    },
  };

  const [chartOptions, setChartOptions] = useState({
    animationEnabled: true,
    exportEnabled: true,
    theme:
      theme === "dark" ? themeSettings.dark.theme : themeSettings.light.theme,
    backgroundColor:
      theme === "dark"
        ? themeSettings.dark.backgroundColor
        : themeSettings.light.backgroundColor,
    title: {
      text: title,
      fontSize: 30,
      fontFamily: "Ubuntu, Arial, sans-serif",
    },
    axisY: {
      title: "Lap Time",
      titleFontSize: 20,
      labelFontSize: 15,
      includeZero: true,
      margin: 50,
      interval: 120,
      labelFormatter: function (e) {
        // Format as MM:SS.SSS
        const minutes = Math.floor(e.value / 60);
        const seconds = (e.value % 60).toFixed(3);
        return `${minutes}:${seconds.padStart(6, "0")}`;
      },
    },
    axisX: {
      title: "End Time",
      titleFontSize: 20,
      labelFontSize: 15,
      valueFormatString: "HH:mm:ss",
    },
    toolTip: {
      shared: false,
      fontSize: 14,
      fontFamily: "Ubuntu, Arial, sans-serif",
      contentFormatter: function (e) {
        const entry = e.entries[0];
        const dataPoint = entry.dataPoint;
        const lapTime = dataPoint.y;
        const minutes = Math.floor(lapTime / 60);
        const seconds = (lapTime % 60).toFixed(3);
        const formattedTime = `${minutes}:${seconds.padStart(6, "0")}`;

        return `<div style="padding: 8px;">
          <strong>${entry.dataSeries.name}</strong><br/>
          <strong>Lap Time:</strong> ${formattedTime}<br/>
          <strong>Type:</strong> ${dataPoint.type || "N/A"}<br/>
          <strong>End Time:</strong> ${new Date(
            dataPoint.x
          ).toLocaleTimeString()}<br/>
          <strong>Lap Number:</strong> ${dataPoint.number || "N/A"}
        </div>`;
      },
    },
    legend: {
      cursor: "pointer",
      fontSize: 20,
      fontFamily: "Ubuntu, Arial, sans-serif",
      itemclick: function (e) {
        if (
          typeof e.dataSeries.visible === "undefined" ||
          e.dataSeries.visible
        ) {
          e.dataSeries.visible = false;
        } else {
          e.dataSeries.visible = true;
        }
        e.chart.render();
      },
    },
    data: [],
  });

  // Process data and update chart when data changes
  useEffect(() => {
    if (!data || !data.devices || !data.laps) {
      setChartOptions((prev) => ({
        ...prev,
        data: [],
      }));
      return;
    }

    const currentColors =
      theme === "dark" ? themeSettings.dark.colors : themeSettings.light.colors;

    // Find the maximum lap time to set axis range with buffer
    let maxLapTime = 0;

    // Group laps by device_id
    const lapsByDevice = {};
    data.laps.forEach((lap) => {
      if (!lap.device_id) return;
      if (!lap.time_delta || !lap.end_time) return;

      if (!lapsByDevice[lap.device_id]) {
        lapsByDevice[lap.device_id] = [];
      }
      lapsByDevice[lap.device_id].push(lap);
    });

    // Process data for each device
    const processedData = Object.keys(lapsByDevice).map((deviceId, index) => {
      const color = currentColors[index % currentColors.length];
      const deviceLaps = lapsByDevice[deviceId];

      // Process laps data to create data points
      const dataPoints = deviceLaps
        .filter((lap) => lap.type !== "Pitstop") // Filter out pitstop laps
        .map((lap, lapIndex) => {
          // Update max lap time if this lap is higher
          if (lap.time_delta > maxLapTime) {
            maxLapTime = lap.time_delta;
          }

          return {
            x: new Date(lap.end_time),
            y: lap.time_delta,
            type: lap.type,
            number: lap.number || "N/A",
          };
        });

      // Sort by end_time to ensure proper line connection
      dataPoints.sort((a, b) => a.x - b.x);

      return {
        type: "line",
        name: data.devices[deviceId] || `Device ${deviceId}`,
        color: color,
        markerType: "circle",
        markerSize: 10,
        lineThickness: 3,
        showInLegend: true,
        dataPoints: dataPoints,
      };
    });

    // Add 15% margin on top of the maximum value
    const axisYMaximum = maxLapTime > 0 ? maxLapTime * 1.15 : undefined;

    // Calculate appropriate interval based on max lap time
    // Using predefined intervals: 20, 30, 60, 120, 180, 300, 600 seconds
    let yAxisInterval = 20; // Default smallest interval
    const predefinedIntervals = [20, 30, 60, 120, 180, 300, 600];

    // Find the appropriate interval that will show 4-8 grid lines
    for (const interval of predefinedIntervals) {
      if (maxLapTime / interval < 8) {
        yAxisInterval = interval;
        break;
      }
    }

    setChartOptions((prev) => ({
      ...prev,
      data: processedData,
      axisY: {
        ...prev.axisY,
        maximum: axisYMaximum,
        interval: yAxisInterval, // Dynamic interval based on data range
      },
    }));
  }, [data, theme]);

  // Update theme when theme context changes
  useEffect(() => {
    setChartOptions((prev) => ({
      ...prev,
      theme:
        theme === "dark" ? themeSettings.dark.theme : themeSettings.light.theme,
      backgroundColor:
        theme === "dark"
          ? themeSettings.dark.backgroundColor
          : themeSettings.light.backgroundColor,
    }));
  }, [theme]);

  useEffect(() => {
    console.log("Data updated:", data);
  }, [data]);

  if (!data || !data.devices || !data.laps || data.laps.length === 0) {
    return (
      <div className="empty">
        <p>No lap time data available | Select laps to analyze</p>
      </div>
    );
  }

  return (
    <div className="lap-time-plot-container">
      <CanvasJSReact.CanvasJSChart
        options={chartOptions}
        containerProps={{ width: "100%", height: "100%" }}
        ref={chartRef}
      />
    </div>
  );
});

LapTimePlot.displayName = "LapTimePlot";

LapTimePlot.propTypes = {
  data: PropTypes.shape({
    devices: PropTypes.objectOf(PropTypes.string).isRequired,
    laps: PropTypes.arrayOf(
      PropTypes.shape({
        device_id: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
          .isRequired,
        time_delta: PropTypes.number.isRequired,
        end_time: PropTypes.string.isRequired,
        type: PropTypes.string,
      })
    ).isRequired,
  }),
  title: PropTypes.string,
};

export default LapTimePlot;
