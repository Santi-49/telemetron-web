import { createContext, useContext } from "react";

/**
 * @internal
 */
export interface GridStackWidgetContextType {
  widget: {
    id: string;
  };
}

/**
 * React context to provide individual widget information to its children.
 * This allows a component rendered inside a widget to know its own widget ID.
 * @internal
 */
// TODO: support full widget metadata
export const GridStackWidgetContext =
  createContext<GridStackWidgetContextType | null>(null);

/**
 * Custom hook to access the GridStackWidgetContext.
 * This provides information about the specific widget the component is rendered in.
 * @returns {GridStackWidgetContextType} The widget context value.
 * @throws {Error} If used outside of a GridStackWidgetContext.Provider.
 * @internal
 */
export function useGridStackWidgetContext() {
  const context = useContext(GridStackWidgetContext);
  if (!context) {
    throw new Error(
      "useGridStackWidgetContext must be used within a GridStackWidgetProvider"
    );
  }
  return context;
}
