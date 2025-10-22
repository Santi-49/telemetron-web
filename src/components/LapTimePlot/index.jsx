import { useEffect, useState, useContext } from "react";
import { DataContext } from "../DataContext";
import LapTimePlot from "./LapTimePlot";

/**
 * A wrapper component that connects the `LapTimePlot` to the `DataContext`.
 * It retrieves `lapTimePlotData` from the context and passes it as a prop to the `LapTimePlot` component.
 * This is useful for placing the plot in layouts like GridStack where direct prop drilling is complex.
 *
 * @returns {React.ReactElement} The `LapTimePlot` component with data from the context.
 */
export default function WrappedLapTimePlot() {
  // Get data from context
  const context = useContext(DataContext);

  return <LapTimePlot data={context.lapTimePlotData} />;
}
