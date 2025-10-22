import type { GridStack, GridStackOptions, GridStackWidget } from "gridstack";
import { createContext, useContext } from "react";

/**
 * Defines the shape of the context provided by `GridStackProvider`.
 */
export interface GridStackContextType {
  /** The initial options passed to the GridStack instance. */
  initialOptions: GridStackOptions;
  /** The active GridStack instance. */
  gridStack: GridStack | null;
  /** Function to add a new widget to the grid. */
  addWidget: (fn: (id: string) => Omit<GridStackWidget, "id">) => void;
  /** Function to remove a widget from the grid by its ID. */
  removeWidget: (id: string) => void;
  /** Function to add a new sub-grid widget. */
  addSubGrid: (
    fn: (
      id: string,
      withWidget: (w: Omit<GridStackWidget, "id">) => GridStackWidget
    ) => Omit<GridStackWidget, "id">
  ) => void;
  /** Function to save the current layout of the grid. */
  saveOptions: () => GridStackOptions | GridStackWidget[] | undefined;

  /** @internal */
  _gridStack: {
    value: GridStack | null;
    set: React.Dispatch<React.SetStateAction<GridStack | null>>;
  };
  /** @internal */
  _rawWidgetMetaMap: {
    value: Map<string, GridStackWidget>;
    set: React.Dispatch<React.SetStateAction<Map<string, GridStackWidget>>>;
  };
}

/**
 * React context for providing the GridStack instance and related methods to child components.
 */
export const GridStackContext = createContext<GridStackContextType | null>(null);

/**
 * Custom hook to access the GridStackContext.
 * It ensures that the hook is used within a `GridStackProvider`.
 * @returns {GridStackContextType} The GridStack context value.
 * @throws {Error} If used outside of a GridStackProvider.
 */
export function useGridStackContext() {
  const context = useContext(GridStackContext);
  if (!context) {
    throw new Error(
      "useGridStackContext must be used within a GridStackProvider"
    );
  }
  return context;
}
