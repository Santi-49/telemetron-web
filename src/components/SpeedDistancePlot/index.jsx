import { useEffect, useState, useContext } from "react";
import { DataContext } from "../DataContext";
import SpeedDistancePlot from "./SpeedDistancePlot";

export default function WrappedSpeedDistancePlot() {
  // Get data from context
  const context = useContext(DataContext);

  return <SpeedDistancePlot data={context.speedDistancePlotData} />;
}
