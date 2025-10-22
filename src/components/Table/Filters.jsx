import React, { use, useRef, useEffect, forwardRef } from "react";
import "./filters.css";
import PopUp from "../PopUp/PopUp";
import FormBody from "./FormBody";

/**
 * Filters an array of data based on a set of filter criteria.
 * Supports various filter types including text, number, select, multi-select, and datetime ranges.
 *
 * @param {object} filters - An object containing the active filter configurations.
 * @param {Array<object>} data - The array of data objects to be filtered.
 * @returns {Array<object>} A new array containing only the rows that match all active filters.
 */
export const Filter_Data = (filters, data) => {
  let filteredData = data.filter((row) => {
    // For all cols
    for (let key in filters) {
      if (filters[key].value) {
        if (filters[key].type === "number") {
          if (!row[key]) {
            return false;
          }

          if (row[key].toString() !== filters[key].value.toString()) {
            return false;
          }
        } else if (["select", "text"].includes(filters[key].type)) {
          if (row[key] !== filters[key].value) {
            return false;
          }
        } else if (filters[key].type === "multi-select") {
          if (!filters[key].value.includes(row[key])) {
            return false;
          }
        } else if (filters[key].type === "datetime") {
          const startDate = new Date(filters[key].value.startDate).getTime();
          const endDate = new Date(filters[key].value.endDate).getTime();
          const rowDate = new Date(row[key]).getTime();

          if (rowDate < startDate || rowDate > endDate) {
            return false;
          }
        }
      }
    }
    return true;
  });
  return filteredData;
};

/**
 * A component that renders a filter popup for a specific table column.
 * It uses the `PopUp` component to display filter options and `FormBody` to render the appropriate input.
 * When a filter is applied, it updates the filter state and triggers a re-filter of the table data.
 *
 * @param {object} props - The component props.
 * @param {object|null} props.showFilter - An object containing the column to filter (`col`) and its `index`, or `null` to hide the popup.
 * @param {React.Dispatch<React.SetStateAction<object|null>>} props.setShowFilter - The state setter function to control the visibility of the filter popup.
 * @param {object} props.filters - The current state object of all active filters.
 * @param {React.Dispatch<React.SetStateAction<object>>} props.setFilters - The state setter function to update the active filters.
 * @param {Array<object>} props.data - The original, unfiltered data for the table.
 * @param {React.Dispatch<React.SetStateAction<Array<object>>>} props.setData - The state setter function to update the displayed (filtered) data.
 * @returns {React.ReactElement} The Filter component, which renders a PopUp.
 */
export default function Filter({
  showFilter,
  setShowFilter,
  filters,
  setFilters,
  data,
  setData,
}) {
  const formBodyRef = useRef(null)


  const Request_Submit = () => {
    if (formBodyRef.current) {
      const sel = formBodyRef.current.getSelectedValue(); // Get the selected value from FormBody
      console.log("Selected Value", sel);
      Handle_Submit(sel)
    }
    else {
      console.log("FormBody ref is null");
    }
  };

  useEffect(() => {
    if (filters && data) {
      const filteredData = Filter_Data(filters, data);
      setData(filteredData);
    }
  }, [filters, data]);

  const Handle_Submit = (sel) => {
    let filtersCopy = { ...filters };
    if (["select", "number", "text"].includes(filtersCopy[showFilter.col].type)) {
      const newValue = sel;
      console.log("New Value", newValue);

      if (newValue === "") {
        if (filtersCopy[showFilter.col]?.value) {
          delete filtersCopy[showFilter.col].value;
        }
      } else {
        if (filtersCopy[showFilter.col]?.value !== newValue) {
          filtersCopy[showFilter.col].value = newValue;
        }
      }
    }
    else if (filtersCopy[showFilter.col].type === "multi-select") {
      const newValue = sel;
      console.log("New Value", newValue);
      if (newValue.length === 0) {
        if (filtersCopy[showFilter.col]?.value) {
          delete filtersCopy[showFilter.col].value;
        }
      } else {
        if (filtersCopy[showFilter.col]?.value !== newValue) {
          filtersCopy[showFilter.col].value = newValue;
        }
      }
    } else if (filtersCopy[showFilter.col].type === "datetime") {
      const newValue = sel;
      console.log("New Value", newValue);
      if (newValue.startDate === "" && newValue.endDate === "") {
        if (filtersCopy[showFilter.col]?.value) {
          delete filtersCopy[showFilter.col].value;
        }
      } else {
        if (filtersCopy[showFilter.col]?.value !== newValue) {
          filtersCopy[showFilter.col].value = newValue;
        }
      }
    }
    setFilters(filtersCopy);
    setShowFilter(null);
  };


  return (
    <PopUp
      title={showFilter ? `Filter by ${showFilter.col}` : ""}
      open={!!showFilter}
      width="400px"
      onClose={() => {
        setShowFilter(null);
      }}
      submitButtons={[
        {
          label: "Cancell",
          className: "btn btn-secondary",
          onClick: () => {
            console.log("Cancell clicked");
            setShowFilter(null)
          },
        },
        {
          label: "Apply",
          className: "btn btn-primary",
          onClick: () => {
            console.log("Submit clicked");
            Request_Submit();
          },
        },
      ]}
    >
      
      <FormBody
        ref = {formBodyRef}
        filters={filters}
        data={data}
        showFilter={showFilter}
      />

    </PopUp>
  );
}
