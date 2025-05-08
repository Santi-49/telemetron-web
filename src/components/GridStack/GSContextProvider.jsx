import { useGridStackContext } from "~/libs/gridstack-react/index.ts";
import { useImperativeHandle, useEffect, use } from "react";
import { add } from "date-fns";

export default function GSContextProvider({ ref }) {
  const { saveOptions, initialOptions, gridStack, removeWidget, addSubGrid } =
    useGridStackContext();

  useImperativeHandle(ref, () => ({
    saveOptions: saveOptions,
    initialOptions: initialOptions,
    removeWidget: removeWidget,
    addSubGrid: addSubGrid,
  }));


  return;
}
