import React, { useState, useEffect, useImperativeHandle, useRef } from "react";
import moment from "moment-timezone";
import "./filters.css";

// Set default timezone globally
moment.tz.setDefault("Europe/Madrid");

/**
 * Renders the specific input control for a filter popup based on the filter type.
 * This component is designed to be used within the `Filter` component's popup.
 * It uses `useImperativeHandle` to expose a `getSelectedValue` method to its parent
 * via a ref passed as a prop, allowing the parent to retrieve the current value of the filter input.
 *
 * @param {object} props - The component props.
 * @param {object} props.filters - The configuration object for all available filters.
 * @param {object} props.showFilter - The state indicating which column's filter is currently being shown.
 * @param {Array<object>} props.data - The table data, used to populate options for select filters.
 * @param {React.RefObject} props.ref - A ref passed from the parent component (`Filter`) to get access to `getSelectedValue`.
 * @returns {React.ReactElement|null} The appropriate form input element for the filter, or null if no filter is active.
 */
export default function FormBody({ filters, showFilter, data, ref }) {
  const [selected, setSelected] = useState(null);
  const [mselected, setMSelected] = useState(
    showFilter &&
      showFilter.col &&
      filters[showFilter.col].type === "multi-select"
      ? Object.fromEntries(
          [...new Set(data.map((item) => item[showFilter.col]))].map(
            (uniqueItem) => [uniqueItem, false]
          )
        )
      : {}
  );
  const [dselected, setDSelected] = useState(
    showFilter && showFilter.col && filters[showFilter.col].type === "datetime"
      ? {
          startDate: moment().format("YYYY-MM-DDTHH:mm"),
          endDate: moment().format("YYYY-MM-DDTHH:mm"),
        }
      : {}
  );

  const formRef = useRef(null);

  const Handle_Select = (e) => {
    setSelected(e);
  };

  const Handle_Toggle = (e, uniqueItem) => {
    e.stopPropagation();
    setMSelected((prev) => ({ ...prev, [uniqueItem]: !prev[uniqueItem] }));
  };

  const getSelectedValue = () => {
    const sel = selected;
    setSelected(null);
    if (showFilter && filters[showFilter.col].type === "select") {
      return sel;
    } else if (showFilter && filters[showFilter.col].type === "number") {
      return sel;
    } else if (showFilter && filters[showFilter.col].type === "text") {
      return sel;
    } else if (showFilter && filters[showFilter.col].type === "multi-select") {
      return Object.keys(mselected).filter((key) => mselected[key]);
    } else if (showFilter && filters[showFilter.col].type === "datetime") {
      console.log("dselected", dselected);
      return dselected;
    } else {
      return null;
    }
  };

  useImperativeHandle(ref, () => ({
    getSelectedValue: getSelectedValue,
  }));

  if (showFilter) {
    if (filters[showFilter.col].type === "number") {
      return (
        <form ref={formRef}>
          <input
            onChange={(e) => setSelected(e.target.value)}
            type="number"
            className="form-control"
          />
        </form>
      );
    } else if (filters[showFilter.col].type === "text") {
      return (
        <form ref={formRef}>
          <input
            onChange={(e) => setSelected(e.target.value)}
            type="text"
            className="form-control"
          />
        </form>
      );
    } else if (filters[showFilter.col].type === "select") {
      return (
        <div className="dropdown whide-dropdown">
          <button
            className="btn btn-primary dropdown-toggle whide-dropdown"
            type="button"
            id="dropdownMenuButton1"
            data-bs-toggle="dropdown"
            aria-expanded="false"
          >
            {selected ? selected : "Select an option"}
          </button>
          <ul
            className="dropdown-menu whide-dropdown"
            aria-labelledby="dropdownMenuButton1"
          >
            {[...new Set(data.map((item) => item[showFilter.col]))].map(
              (uniqueItem, index) => {
                return (
                  <li key={index}>
                    <a
                      className="dropdown-item"
                      onClick={() => {
                        Handle_Select(uniqueItem);
                      }}
                    >
                      {uniqueItem}
                    </a>
                  </li>
                );
              }
            )}
          </ul>
        </div>
      );
    } else if (filters[showFilter.col].type === "multi-select") {
      return (
        <div className="dropdown whide-dropdown">
          <button
            className="btn btn-primary dropdown-toggle whide-dropdown"
            type="button"
            id="dropdownMenuButton1"
            data-bs-toggle="dropdown"
            aria-expanded="false"
          >
            Select multiple options
          </button>
          <ul
            className="dropdown-menu whide-dropdown"
            aria-labelledby="dropdownMenuButton1"
          >
            {[...new Set(data.map((item) => item[showFilter.col]))].map(
              (uniqueItem, index) => {
                return (
                  <li key={index}>
                    <a
                      className={
                        mselected[uniqueItem]
                          ? "dropdown-item active"
                          : "dropdown-item"
                      }
                      onClick={(e) => {
                        Handle_Toggle(e, uniqueItem);
                      }}
                    >
                      {uniqueItem}
                    </a>
                  </li>
                );
              }
            )}
          </ul>
        </div>
      );
    } else if (filters[showFilter.col].type === "datetime") {
      return (
        <form ref={formRef}>
          <label className="form-label" htmlFor="startDate">
            Start Date
          </label>
          <input
            onChange={(e) =>
              setDSelected((selected) => ({
                ...selected,
                startDate: moment(e.target.value).tz("Europe/Madrid").format(),
              }))
            }
            type="datetime-local"
            className="form-control mb-3"
            id="startDate"
            max={formRef.current?.endDate?.value}
          />
          <label className="form-label" htmlFor="endDate">
            End Date
          </label>
          <input
            onChange={(e) =>
              setDSelected((selected) => ({
                ...selected,
                endDate: moment(e.target.value).tz("Europe/Madrid").format(),
              }))
            }
            type="datetime-local"
            className="form-control"
            id="endDate"
            min={formRef.current?.startDate?.value}
            max={moment().add(1, "minute").format("YYYY-MM-DDTHH:mm")}
            defaultValue={moment().add(1, "minute").format("YYYY-MM-DDTHH:mm")}
          />
        </form>
      );
    }
  }
}
