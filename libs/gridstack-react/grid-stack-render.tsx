import { createPortal } from "react-dom";
import { useGridStackContext } from "./grid-stack-context";
import { useGridStackRenderContext } from "./grid-stack-render-context";
import { GridStackWidgetContext } from "./grid-stack-widget-context";
import { GridStackWidget } from "gridstack";
import { ComponentType } from "react";

/**
 * Describes the data structure for serializing a React component's information
 * into a GridStack widget's `content` property.
 */
export interface ComponentDataType<T = object> {
  /** The name of the component, used as a key in the `componentMap`. */
  name: string;
  /** The props to be passed to the component. */
  props: T;
}

/**
 * Defines the type for the map of available components that can be rendered in the grid.
 * The keys are component names (strings) and the values are the React component types.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ComponentMap = Record<string, ComponentType<any>>;

/**
 * Parses the JSON string from a widget's `content` property into a ComponentDataType object.
 * @param meta - The GridStack widget metadata.
 * @returns The parsed component data, including any error that occurred during parsing.
 * @internal
 */
function parseWeightMetaToComponentData(
  meta: GridStackWidget
): ComponentDataType & { error: unknown } {
  let error = null;
  let name = "";
  let props = {};
  try {
    if (meta.content) {
      const result = JSON.parse(meta.content) as {
        name: string;
        props: object;
      };
      name = result.name;
      props = result.props;
    }
  } catch (e) {
    error = e;
  }
  return {
    name,
    props,
    error,
  };
}

/**
 * This component is responsible for rendering the actual React components inside the GridStack layout.
 * It iterates over the widgets managed by GridStack, finds the corresponding React component from the
 * `componentMap`, and uses a React Portal to render it into the correct DOM element.
 * @internal
 *
 * @param {object} props - The component props.
 * @param {ComponentMap} props.componentMap - A map linking component names to their React component definitions.
 * @returns {React.ReactElement} A fragment containing all the portaled widget components.
 */
export function GridStackRender(props: { componentMap: ComponentMap }) {
  const { _rawWidgetMetaMap } = useGridStackContext();
  const { getWidgetContainer } = useGridStackRenderContext();

  return (
    <>
      {Array.from(_rawWidgetMetaMap.value.entries()).map(([id, meta]) => {
        const componentData = parseWeightMetaToComponentData(meta);

        const WidgetComponent = props.componentMap[componentData.name];

        const widgetContainer = getWidgetContainer(id);

        if (!widgetContainer) {
          throw new Error(`Widget container not found for id: ${id}`);
        }

        return (
          <GridStackWidgetContext.Provider key={id} value={{ widget: { id } }}>
            {createPortal(
              <WidgetComponent {...componentData.props} />,
              widgetContainer
            )}
          </GridStackWidgetContext.Provider>
        );
      })}
    </>
  );
}
