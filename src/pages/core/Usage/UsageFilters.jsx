import { set } from "date-fns";

/**
 * A component that renders a set of filter controls for the Usage Dashboard.
 * It includes dropdowns to filter by specific actions or users, buttons to
 * select a time interval (Day, Week, Month, All), and a switch to toggle
 * the "unique users" view. This component manages the UI for these filters
 * and communicates the selected filter states back to the parent `Usage` component.
 *
 * @param {object} props - The component props.
 * @param {boolean} props.actionsActive - State indicating whether the "Actions" view is active.
 * @param {React.Dispatch<React.SetStateAction<boolean>>} props.setActionsActive - State setter for the active view.
 * @param {boolean} props.uniqueUsers - State for the "Unique users" toggle.
 * @param {React.Dispatch<React.SetStateAction<boolean>>} props.setUniqueUsers - State setter for the "Unique users" toggle.
 * @param {object} props.selectedActions - State object for which actions are selected for filtering.
 * @param {React.Dispatch<React.SetStateAction<object>>} props.setSelectedActions - State setter for the selected actions.
 * @param {object} props.selectedUsers - State object for which users are selected for filtering.
 * @param {React.Dispatch<React.SetStateAction<object>>} props.setSelectedUsers - State setter for the selected users.
 * @param {string} props.interval - The currently selected time interval ('Day', 'Week', 'Month', 'All').
 * @param {React.Dispatch<React.SetStateAction<string>>} props.setInterval - State setter for the time interval.
 * @returns {React.ReactElement} The UsageFilters component.
 */
export default function UsageFilters({
  actionsActive,
  setActionsActive,
  uniqueUsers,
  setUniqueUsers,
  selectedActions,
  setSelectedActions,
  selectedUsers,
  setSelectedUsers,
  interval,
  setInterval,
}) {
  return (
    <div className="horizontal mb-2">
      <div className="btn-group ms-2 " role="group">
        <button
          type="button"
          className={
            "btn " + (actionsActive ? "btn-primary" : "btn-outline-primary")
          }
          onClick={() => setActionsActive(true)}
        >
          Actions
        </button>
        <button
          type="button"
          className="btn btn-primary dropdown-toggle dropdown-toggle-split"
          data-bs-toggle="dropdown"
          aria-expanded="false"
        >
          <span className="visually-hidden">Toggle Dropdown</span>
        </button>

        <ul className="dropdown-menu">
          <li>
            <a
              className={
                Object.values(selectedActions).every((value) => !value)
                  ? "dropdown-item active"
                  : "dropdown-item"
              }
              href="#"
              onClick={() => {
                setSelectedActions((prev) => {
                  const newActions = { ...prev };
                  Object.keys(newActions).forEach((key) => {
                    newActions[key] = false;
                  });
                  return newActions;
                });
              }}
            >
              All
            </a>
          </li>
          <hr className="dropdown-divider" />
          {selectedActions &&
            Object.keys(selectedActions).map((action) => {
              return (
                <li key={action}>
                  <a
                    className={
                      selectedActions[action]
                        ? "dropdown-item active"
                        : "dropdown-item"
                    }
                    href="#"
                    onClick={(e) => {
                      setSelectedActions((prev) => {
                        e.preventDefault();
                        e.stopPropagation();
                        const newActions = { ...prev };
                        newActions[action] = !newActions[action];
                        return newActions;
                      });
                    }}
                  >
                    {action}
                  </a>
                </li>
              );
            })}
        </ul>
      </div>
      <div className="btn-group ms-2 " role="group" aria-label="Basic example">
        <button
          type="button"
          className={
            "btn " + (!actionsActive ? "btn-primary" : "btn-outline-primary")
          }
          onClick={() => setActionsActive(false)}
        >
          Users
        </button>
        <button
          type="button"
          className="btn btn-primary dropdown-toggle dropdown-toggle-split"
          data-bs-toggle="dropdown"
          aria-expanded="false"
        >
          <span className="visually-hidden">Toggle Dropdown</span>
        </button>
        <ul className="dropdown-menu">
          <li>
            <a
              className={
                Object.values(selectedUsers).every((value) => !value)
                  ? "dropdown-item active"
                  : "dropdown-item"
              }
              href="#"
              onClick={() => {
                setSelectedUsers((prev) => {
                  const newUsers = { ...prev };
                  Object.keys(newUsers).forEach((key) => {
                    newUsers[key] = false;
                  });
                  return newUsers;
                });
              }}
            >
              All
            </a>
          </li>
          <hr className="dropdown-divider" />
          {selectedUsers &&
            Object.keys(selectedUsers).map((action) => {
              return (
                <li key={action}>
                  <a
                    className={
                      selectedUsers[action]
                        ? "dropdown-item active"
                        : "dropdown-item"
                    }
                    href="#"
                    onClick={(e) => {
                      setSelectedUsers((prev) => {
                        e.preventDefault();
                        e.stopPropagation();
                        const newUsers = { ...prev };
                        newUsers[action] = !newUsers[action];
                        return newUsers;
                      });
                    }}
                  >
                    {action}
                  </a>
                </li>
              );
            })}
        </ul>
      </div>
      <div className="btn-group ms-2 " role="group">
        <button
          type="button"
          className={
            "btn " +
            (interval === "All" ? "btn-primary" : "btn-outline-primary")
          }
          onClick={() => setInterval("All")}
        >
          All
        </button>
        <button
          type="button"
          className={
            "btn " +
            (interval === "Month" ? "btn-primary" : "btn-outline-primary")
          }
          onClick={() => setInterval("Month")}
        >
          Month
        </button>
        <button
          type="button"
          className={
            "btn " +
            (interval === "Week" ? "btn-primary" : "btn-outline-primary")
          }
          onClick={() => setInterval("Week")}
        >
          Week
        </button>
        <button
          type="button"
          className={
            "btn " +
            (interval === "Day" ? "btn-primary" : "btn-outline-primary")
          }
          onClick={() => setInterval("Day")}
        >
          Day
        </button>
      </div>
      <div className="form-check form-switch ms-3 h-center">
        <input
          className="form-check-input"
          type="checkbox"
          id="flexSwitchCheckDefault"
          checked={uniqueUsers}
          onChange={(e) => {
            setUniqueUsers(e.target.checked);
          }}
        />
        <label className="form-check-label" htmlFor="flexSwitchCheckDefault">
          Unique users
        </label>
      </div>
    </div>
  );
}
