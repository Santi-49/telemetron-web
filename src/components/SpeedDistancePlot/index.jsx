import { useEffect, useState, useContext } from "react";
import { DataContext } from "../DataContext";
import SpeedDistancePlot from "./SpeedDistancePlot";

/**
 * A wrapper component that connects the `SpeedDistancePlot` to the `DataContext`.
 * It retrieves `speedDistancePlotData` from the context and passes it as a prop to the `SpeedDistancePlot` component.
 * This is useful for placing the plot in layouts like GridStack where direct prop drilling is complex.
 *
 * @returns {React.ReactElement} The `SpeedDistancePlot` component with data from the context.
 */
export default function WrappedSpeedDistancePlot() {
  // Get data from context
  const context = useContext(DataContext);

  return <SpeedDistancePlot data={context.speedDistancePlotData} />;
}
