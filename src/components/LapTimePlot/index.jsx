import { useEffect, useState, useContext } from "react";
import { DataContext } from "../DataContext";
import LapTimePlot from "./LapTimePlot";

export default function WrappedLapTimePlot() {
  // Get data from context
  const context = useContext(DataContext);

  return <LapTimePlot data={context.lapTimePlotData} />;
}
