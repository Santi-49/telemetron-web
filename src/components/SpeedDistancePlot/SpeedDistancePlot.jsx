import React, { useState, useContext, useRef, useEffect, memo } from "react";
import CanvasJSReact from "@canvasjs/react-charts";
import { ThemeContext } from "components/ThemeContext";
import PropTypes from "prop-types";
import "./SpeedDistancePlot.css";

/**
 * Smooths a set of data points using a moving average algorithm.
 * @param {Array<object>} dataPoints - The array of data points to smooth. Each point must have a `y` value.
 * @param {number} [windowSize=5] - The size of the moving average window.
 * @returns {Array<object>} A new array containing the smoothed data points.
 */
const smoothData = (dataPoints, windowSize = 5) => {
  if (!dataPoints || dataPoints.length <= windowSize) {
    return dataPoints;
  }

  const smoothed = [];
  const halfWindow = Math.floor(windowSize / 2);

  for (let i = 0; i < dataPoints.length; i++) {
    let sum = 0;
    let count = 0;

    // Calculate the window range, handling edge cases
    const start = Math.max(0, i - halfWindow);
    const end = Math.min(dataPoints.length - 1, i + halfWindow);

    // Sum up values in the window
    for (let j = start; j <= end; j++) {
      sum += dataPoints[j].y;
      count++;
    }

    // Create a new point with smoothed y value but keeping all other properties
    smoothed.push({
      ...dataPoints[i],
      y: sum / count,
    });
  }

  return smoothed;
};

/**
 * A memoized React component that renders a line chart to visualize speed versus distance for various laps.
 * It uses CanvasJS for charting, is theme-aware, and can apply a moving average smoothing to the data.
 * Each lap for each device is rendered as a separate series on the chart.
 *
 * @param {object} props - The component props.
 * @param {object} props.data - The data object for the plot.
 * @param {object} props.data.devices - An object mapping device IDs to device names.
 * @param {Array<object>} props.data.laps - An array of lap objects, each containing `positions` data.
 * @param {string} [props.title="Speed vs Distance Analysis"] - The title of the chart.
 * @param {boolean} [props.smoothing=true] - Whether to apply smoothing to the speed data.
 * @param {number} [props.windowSize=5] - The window size for the moving average smoothing algorithm.
 * @returns {React.ReactElement} The SpeedDistancePlot component.
 */
const SpeedDistancePlot = memo(
  ({
    data,
    title = "Speed vs Distance Analysis",
    smoothing = true,
    windowSize = 5,
  }) => {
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
        title: "Speed (km/h)",
        titleFontSize: 20,
        labelFontSize: 15,
        includeZero: true,
        margin: 50,
      },
      axisX: {
        title: "Distance (m)",
        titleFontSize: 20,
        labelFontSize: 15,
        valueFormatString: "#,### m",
      },
      toolTip: {
        shared: false,
        fontSize: 14,
        fontFamily: "Ubuntu, Arial, sans-serif",
        contentFormatter: function (e) {
          const entry = e.entries[0];
          const dataPoint = entry.dataPoint;

          return `<div style="padding: 8px;">
          <strong>${entry.dataSeries.name}</strong><br/>
          <strong>Speed:</strong> ${dataPoint.y.toFixed(1)} km/h<br/>
          <strong>Distance:</strong> ${dataPoint.x.toFixed(1)} m<br/>
          <strong>Elevation:</strong> ${
            dataPoint.elevation?.toFixed(1) || "N/A"
          } m<br/>
          <strong>Slope:</strong> ${dataPoint.slope?.toFixed(1) || "N/A"}%<br/>
          <strong>Lap Number:</strong> ${dataPoint.lapNumber || "N/A"}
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
        theme === "dark"
          ? themeSettings.dark.colors
          : themeSettings.light.colors;

      // Find the maximum speed to set axis range with buffer
      let maxSpeed = 0;
      let maxDistance = 0;

      // Process data for each device and lap
      const processedData = [];

      // Group laps by device_id
      const lapsByDevice = {};
      data.laps.forEach((lap) => {
        if (!lap.device_id) return;

        if (!lapsByDevice[lap.device_id]) {
          lapsByDevice[lap.device_id] = [];
        }
        lapsByDevice[lap.device_id].push(lap);
      });

      // Process each device's laps
      Object.entries(lapsByDevice).forEach(
        ([deviceId, deviceLaps], deviceIndex) => {
          // Filter out pitstop laps
          const filteredLaps = deviceLaps.filter(
            (lap) => lap.type !== "Pitstop"
          );

          // Process each lap for this device
          filteredLaps.forEach((lap, lapIndex) => {
            if (
              !lap.positions ||
              !Array.isArray(lap.positions) ||
              lap.positions.length === 0
            ) {
              return;
            }

            // Generate a unique color for each lap
            const colorIndex =
              (deviceIndex * 10 + lapIndex) % currentColors.length;
            const color = currentColors[colorIndex];

            // Create data points for this lap - filter out null distance values
            const dataPoints = lap.positions
              .filter(
                (position) =>
                  position.distance !== null && position.distance !== undefined
              )
              .map((position) => {
                // Update max values for axis scaling
                if (position.speed > maxSpeed) {
                  maxSpeed = position.speed;
                }
                if (position.distance > maxDistance) {
                  maxDistance = position.distance;
                  return {};
                }

                return {
                  x: position.distance,
                  y: position.speed,
                  elevation: position.elevation,
                  slope: position.slope,
                  lapNumber: lap.number,
                };
              })
              .filter((point) => point)

            // Sort by distance to ensure proper line connection
            dataPoints.sort((a, b) => a.x - b.x);

            // Smooth the data points using moving average if smoothing is enabled
            const processedPoints = smoothing
              ? smoothData(dataPoints, windowSize)
              : dataPoints;

            // Add this lap as a series
            processedData.push({
              type: "line",
              name: `${data.devices[deviceId]} - Lap ${
                lap.number || lapIndex + 1
              }`,
              color: color,
              markerType: "circle",
              markerSize: 0, // No markers for cleaner look with high-density data
              lineThickness: 3,
              showInLegend: true,
              dataPoints: processedPoints,
            });
          });
        }
      );

      // Set fixed Y-axis range from 0 to 50 km/h

      setChartOptions((prev) => ({
        ...prev,
        data: processedData,
        axisY: {
          ...prev.axisY,
          minimum: 0,
          maximum: 60, // Dynamic maximum with 10% buffer, at least 200
          interval: 10, // Dynamic interval based on max speed
        },
        axisX: {
          ...prev.axisX,
          minimum: 0,
          maximum: maxDistance, // Add 5% buffer to max distance
        },
      }));
    }, [data, theme, smoothing, windowSize]);

    // Update theme when theme context changes
    useEffect(() => {
      setChartOptions((prev) => ({
        ...prev,
        theme:
          theme === "dark"
            ? themeSettings.dark.theme
            : themeSettings.light.theme,
        backgroundColor:
          theme === "dark"
            ? themeSettings.dark.backgroundColor
            : themeSettings.light.backgroundColor,
      }));
    }, [theme]);

    if (!data || !data.devices || !data.laps || data.laps.length === 0) {
      return (
        <div className="empty">
          <p>No speed-distance data available | Select laps to analyze</p>
        </div>
      );
    }

    return (
      <div className="speed-distance-plot-container">
        <CanvasJSReact.CanvasJSChart
          options={chartOptions}
          containerProps={{ width: "100%", height: "100%" }}
          ref={chartRef}
        />
      </div>
    );
  }
);

SpeedDistancePlot.displayName = "SpeedDistancePlot";

SpeedDistancePlot.propTypes = {
  data: PropTypes.shape({
    devices: PropTypes.objectOf(PropTypes.string).isRequired,
    laps: PropTypes.arrayOf(
      PropTypes.shape({
        device_id: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
          .isRequired,
        number: PropTypes.number,
        start_time: PropTypes.string,
        positions: PropTypes.arrayOf(
          PropTypes.shape({
            distance: PropTypes.number.isRequired,
            speed: PropTypes.number.isRequired,
            slope: PropTypes.number,
            elevation: PropTypes.number,
          })
        ).isRequired,
      })
    ).isRequired,
  }),
  title: PropTypes.string,
  smoothing: PropTypes.bool,
  windowSize: PropTypes.number,
};

export default SpeedDistancePlot;
