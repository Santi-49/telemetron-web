import {
  GridStackProvider,
  GridStackRender,
  GridStackRenderProvider,
} from "~/libs/gridstack-react/index.ts"
import "gridstack/dist/gridstack.css";
import GSContextProvider from "./GSContextProvider";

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
