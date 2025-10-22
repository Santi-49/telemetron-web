import React, {
  useState,
  useEffect,
  useContext,
  useMemo,
  useCallback,
} from "react";
import "./table.css";
import PopUp from "../PopUp/PopUp";
import Filter from "./Filters";
import { MessageContext } from "../FlashMessages/MessageContext.jsx";

/**
 * A highly reusable and feature-rich table component.
 * It supports sorting, filtering, custom cell rendering, row clicking, deletion,
 * and a loading state with skeleton placeholders.
 *
 * @param {object} props - The component props.
 * @param {string[]} props.headers - An array of strings for the table column headers.
 * @param {string[]} props.cols - An array of strings representing the keys to access data in the row objects. The order must match the `headers` array.
 * @param {Array<object>} props.rows - An array of data objects to be displayed in the table rows.
 * @param {(row: object) => void} [props.onRowClick] - An optional callback function to be executed when a row is clicked.
 * @param {(row: object) => void|Promise<void>} [props.onDelete] - An optional callback function for deleting a row. If provided, a "Delete" button column is added to the table.
 * @param {boolean} [props.isLoading] - A boolean flag to indicate if data is loading. When true, skeleton rows are displayed.
 * @param {number} [props.loading_length=5] - The number of skeleton rows to display during the loading state.
 * @param {object} [props.filter_types] - An object defining the available filter configurations for columns.
 * @param {object.<string, (row: object) => React.ReactNode>} [props.columnRenderers] - An object mapping column keys to custom render functions for that column's cells.
 * @param {(row: object) => string} [props.getRowClassName] - An optional function that returns a custom CSS class name for a given row.
 * @returns {React.ReactElement} The Table component.
 */
export default function Table({
  headers,
  cols,
  rows,
  onRowClick,
  onDelete,
  isLoading,
  loading_length = 5,
  filter_types,
  columnRenderers,
  getRowClassName,
}) {
  const [displayRows, setDisplayRows] = useState(rows || []);
  const [showFilter, setShowFilter] = useState(null);
  const [filters, setFilters] = useState(filter_types || {});
  const { addMessage } = useContext(MessageContext);
  const [showClear, setShowClear] = useState(false);
  const [deletingRows, setDeletingRows] = useState(new Set());

  // Set loading cursor
  useEffect(() => {
    document.body.style.cursor = isLoading ? "wait" : "default";
    return () => {
      document.body.style.cursor = "default";
    };
  }, [isLoading]);

  // Update display rows when source rows change
  useEffect(() => {
    if (!isLoading && rows) {
      setDisplayRows(rows);
    }
  }, [rows, isLoading]);

  // Track if any filters are active
  useEffect(() => {
    setShowClear(Object.values(filters).some((filter) => filter.value));
  }, [filters]);

  // Memoize handlers to prevent unnecessary re-renders
  const handleClick = useCallback(
    (row) => {
      if (onRowClick) {
        onRowClick(row);
      }
    },
    [onRowClick]
  );

  const handleDelete = useCallback(
    (row) => {
      if (onDelete && row.id !== undefined) {
        // Add row id to deleting set to temporarily hide it
        setDeletingRows((prevDeletingRows) => {
          const newDeletingRows = new Set(prevDeletingRows);
          newDeletingRows.add(row.id);
          return newDeletingRows;
        });

        // Call the provided onDelete function
        Promise.resolve(onDelete(row)).finally(() => {
          // After onDelete completes, wait 2 more seconds before showing the row again
          // (if it's still in the data - the parent component might have removed it)
          setTimeout(() => {
            setDeletingRows((prevDeletingRows) => {
              const newDeletingRows = new Set(prevDeletingRows);
              newDeletingRows.delete(row.id);
              return newDeletingRows;
            });
          }, 2000);
        });
      }
    },
    [onDelete]
  );

  const handleFilter = useCallback((col, index) => {
    return () => {
      setShowFilter({ col, index });
    };
  }, []);

  const handleClearFilters = useCallback(() => {
    const copyFilters = { ...filters };
    Object.keys(copyFilters).forEach((key) => {
      if (copyFilters[key].value) {
        delete copyFilters[key].value;
      }
    });
    setFilters(copyFilters);
    addMessage({ type: "success", text: "Filters cleared" });
  }, [filters, addMessage]);

  const handleClearFilter = useCallback(
    (col) => {
      const copyFilters = { ...filters };
      if (copyFilters[col].value) {
        delete copyFilters[col].value;
        setFilters(copyFilters);
      }
    },
    [filters]
  );

  // Memoize skeleton rows to prevent re-creation during renders
  const skeletonRows = useMemo(() => {
    if (!isLoading) return [];
    return Array.from({ length: loading_length }).map((_, index) => (
      <tr key={`skeleton-${index}`}>
        {Array.from({ length: headers.length + (onDelete ? 1 : 0) }).map(
          (_, cellIndex) => (
            <td key={`skeleton-cell-${index}-${cellIndex}`}>
              <div className="skeleton-cell loading"></div>
            </td>
          )
        )}
      </tr>
    ));
  }, [isLoading, loading_length, headers.length, onDelete]);

  return (
    <>
      <Filter
        showFilter={showFilter}
        setShowFilter={setShowFilter}
        filters={filters}
        setFilters={setFilters}
        data={rows}
        setData={setDisplayRows}
      />

      {showClear && (
        <button className="btn btn-secondary mb-4" onClick={handleClearFilters}>
          <img
            src="/ima/filter_off.svg"
            alt="Filter Off"
            className="inv-color me-2"
          />
          Clear All Filters
        </button>
      )}

      <table className="table">
        <thead>
          <tr>
            {headers.map((col, index) => (
              <th
                key={`header-${index}`}
                scope="col"
                style={filters[cols[index]] ? { cursor: "pointer" } : {}}
              >
                <span
                  onClick={
                    filters[cols[index]]
                      ? handleFilter(cols[index], index)
                      : undefined
                  }
                >
                  {col}
                </span>
                {filters[cols[index]] && filters[cols[index]].value && (
                  <img
                    src="/ima/filter.svg"
                    alt="Filter On"
                    className="inv-color ms-1 filter-icon"
                    onClick={() => handleClearFilter(cols[index])}
                  />
                )}
              </th>
            ))}
            {onDelete && <th scope="col">Delete</th>}
          </tr>
        </thead>
        <tbody>
          {isLoading
            ? skeletonRows
            : displayRows.map((row, rowIndex) => {
                // Skip rendering rows that are currently being deleted
                if (row.id !== undefined && deletingRows.has(row.id)) {
                  return null;
                }

                return (
                  <tr
                    key={`row-${rowIndex}`}
                    onClick={() => handleClick(row)}
                    className={`${onRowClick ? "clickable-row" : ""} ${
                      getRowClassName ? getRowClassName(row) : ""
                    }`.trim()}
                  >
                    {cols.map((col, cellIndex) => (
                      <td key={`cell-${rowIndex}-${cellIndex}`}>
                        {columnRenderers && columnRenderers[col]
                          ? columnRenderers[col](row)
                          : row[col]}
                      </td>
                    ))}
                    {onDelete && (
                      <td>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(row);
                          }}
                          className="btn btn-danger"
                        >
                          <img src="/ima/delete.svg" alt="Delete" />
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
        </tbody>
      </table>
    </>
  );
}
