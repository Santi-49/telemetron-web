import { useGridStackContext } from "~/libs/gridstack-react/index.ts";
import { useImperativeHandle } from "react";

/**
 * A component that acts as a bridge to the GridStack context.
 * It uses `useImperativeHandle` to expose GridStack's imperative API
 * (like `saveOptions`, `removeWidget`, etc.) to a parent component via a ref.
 * This allows parent components to control the GridStack instance programmatically.
 *
 * @param {object} props - The component props.
 * @param {React.RefObject} props.ref - A React ref that will be populated with the GridStack API methods.
 * @returns {null} This component does not render any output.
 */
export default function GSContextProvider({ ref }) {
  const { saveOptions, initialOptions, removeWidget, addSubGrid } =
    useGridStackContext();

  useImperativeHandle(ref, () => ({
    saveOptions: saveOptions,
    initialOptions: initialOptions,
    removeWidget: removeWidget,
    addSubGrid: addSubGrid,
  }));


  return null;
}
