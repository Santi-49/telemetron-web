/* App.js */
import React, { useState, useContext, useRef, useEffect, memo } from "react";
import CanvasJSReact from "@canvasjs/react-charts";
import { ThemeContext } from "components/ThemeContext";
import { useGridStackContext } from "~/libs/gridstack-react/index.ts";
import { DataContext } from "../DataContext.jsx";

/**
 * A memoized component that renders a CanvasJS column chart.
 * The chart displays statistical data and is theme-aware.
 * It can receive data directly via props or consume it from `DataContext`.
 * The component is designed to be resizable within a GridStack layout.
 *
 * @param {object} props - The component props.
 * @param {Array<object>} [props.data] - An array of data points for the chart. If not provided, data is sourced from `DataContext`.
 * @returns {React.ReactElement} The Chart component.
 */
const Chart = memo(({ data }) => {
  const chartRef = useRef(null);
  const { theme } = useContext(ThemeContext);
  const resizeTimeoutRef = useRef(null);

  // Default theme settings based on app theme
  const themeSettings = {
    dark: {
      theme: "dark2",
      backgroundColor: "transparent",
      color: "#4A90E2",
    },
    light: {
      theme: "light1",
      backgroundColor: "transparent",
      color: "#0077B6",
    },
  };

  // Determine what data to use and where to get it from
  let chartData = data;
  let gridStack = null;
  let filters = null;

  if (!data) {
    gridStack = useGridStackContext().gridStack;
    chartData = useContext(DataContext).chartData;
    filters = useContext(DataContext).filters;
  }

  const [chartOptions, setChartOptions] = useState({
    animationEnabled: true,
    exportEnabled: false,
    theme:
      theme === "dark" ? themeSettings.dark.theme : themeSettings.light.theme,
    backgroundColor:
      theme === "dark"
        ? themeSettings.dark.backgroundColor
        : themeSettings.light.backgroundColor,
    title: { text: "Loading..." },
    axisY: { includeZero: true },
    axisX: {},
    data: [
      {
        type: "column",
        indexLabelFontColor: "#5A5757",
        indexLabelPlacement: "outside",
        color:
          theme === "dark"
            ? themeSettings.dark.color
            : themeSettings.light.color,
        dataPoints: [],
      },
    ],
  });

  // Update chart when data or filters change
  useEffect(() => {
    if (!chartData) return;

    setChartOptions((prevOptions) => ({
      ...prevOptions,
      title: { text: "Statistics" },
      data: [
        {
          ...prevOptions.data[0],
          dataPoints: chartData,
        },
      ],
      axisX: filters?.timestamp?.value
        ? {
            title: "Date",
            minimum: new Date(
              filters.timestamp.value.startDate.replace("T", " ")
            ),
            maximum: new Date(
              filters.timestamp.value.endDate.replace("T", " ")
            ),
          }
        : { title: "Date" },
    }));
  }, [chartData, filters]);

  // Handle resize with debouncing
  useEffect(() => {
    if (!gridStack) return;

    const handleResize = (event, el) => {
      if (!chartRef.current || "Chart" !== el.getAttribute("gs-id")) return;

      // Clear previous timeout
      if (resizeTimeoutRef.current) {
        clearTimeout(resizeTimeoutRef.current);
      }

      // Debounce resize operation
      resizeTimeoutRef.current = setTimeout(() => {
        setChartOptions((prev) => ({
          ...prev,
          animationEnabled: !prev.animationEnabled,
        }));
      }, 300);
    };

    gridStack.on("resizestop", handleResize);

    return () => {
      gridStack.off("resizestop", handleResize);
    };
  }, [gridStack]);

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <CanvasJSReact.CanvasJSChart
        options={chartOptions}
        containerProps={{ width: "100%", height: "100%" }}
        ref={chartRef}
      />
    </div>
  );
});

Chart.displayName = "Chart"; // For debugging in React DevTools
export default Chart;
