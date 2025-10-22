import {
  GridStackProvider,
  GridStackRender,
  GridStackRenderProvider,
} from "~/libs/gridstack-react/index.ts"
import "gridstack/dist/gridstack.css";
import GSContextProvider from "./GSContextProvider";

/**
 * A wrapper component that sets up a GridStack layout.
 * It initializes the GridStack context, provides a way to interact with the GridStack API via a ref,
 * and renders the grid items based on a component map.
 *
 * @param {object} props - The component props.
 * @param {object} props.gridOptions - The initial configuration options for the GridStack instance.
 * @param {object} props.componentMap - A map where keys are widget identifiers and values are the React components to render for those widgets.
 * @param {React.RefObject} props.ref - A React ref that will be forwarded to `GSContextProvider` to expose the GridStack API.
 * @returns {React.ReactElement} The GridStack component.
 */
export default function GridStackC({ gridOptions, componentMap, ref}) {

  return (
    <GridStackProvider initialOptions={gridOptions}>
      <GSContextProvider ref={ref}/>
      <GridStackRenderProvider>

        <GridStackRender componentMap={componentMap} />
      </GridStackRenderProvider>

    </GridStackProvider>
  );
}
