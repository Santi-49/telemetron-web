import { createContext, useContext } from "react";

/**
 * @internal
 */
export interface GridStackRenderContextType {
  /**
   * Retrieves the HTML container element for a specific widget.
   * This is used internally to portal the React component into the correct GridStack widget div.
   * @param widgetId - The ID of the widget.
   * @returns The HTMLElement of the widget container, or `null` if not found.
   */
  getWidgetContainer: (widgetId: string) => HTMLElement | null;
}

/**
 * React context for providing rendering-specific utilities to GridStack widgets.
 * @internal
 */
export const GridStackRenderContext =
  createContext<GridStackRenderContextType | null>(null);

/**
 * Custom hook to access the GridStackRenderContext.
 * It provides access to rendering utilities, such as getting a widget's container element.
 * @returns {GridStackRenderContextType} The GridStack render context value.
 * @throws {Error} If used outside of a GridStackRenderProvider.
 * @internal
 */
export function useGridStackRenderContext() {
  const context = useContext(GridStackRenderContext);
  if (!context) {
    throw new Error(
      "useGridStackRenderContext must be used within a GridStackRenderProvider"
    );
  }
  return context;
}
