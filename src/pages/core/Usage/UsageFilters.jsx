import { set } from "date-fns";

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
