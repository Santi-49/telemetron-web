import React, {
  useEffect,
  useRef,
  useState,
  createContext,
  useContext,
} from "react";
import "./Usage.css";
import Chart from "components/Chart/Chart.jsx";
import { DataContext } from "components/DataContext.jsx";
import { MessageContext } from "components/FlashMessages/MessageContext.jsx";
import GridStackC from "components/GridStack/GridStack";
import ButtonGroup from "components/ButtonGroup/ButtonGroup";
import { groupAndCountEvents } from "./addLogs";
import { getUsage } from "~/src/api/api.js";
import StatItem from "components/StatsItem/StatItem.jsx";
import { Filter_Data } from "components/Table/Filters";
import UsageFilters from "./UsageFilters";
import moment from "moment-timezone";
import { useLoading } from 'components/LoadingContext';

/**
 * Renders a customizable dashboard for visualizing application usage statistics.
 * This component fetches usage logs, processes them, and displays them in various
 * formats within a GridStack layout. Users can switch between viewing data grouped
 * by actions or by users, apply filters, and customize the dashboard layout.
 *
 * @returns {React.ReactElement} The Usage Dashboard page component.
 */
export default function Usage() {
  const { addMessage } = useContext(MessageContext);
  const { start, stop } = useLoading();
  const [editing, setEditing] = useState(false);
  const gsRef = useRef(null);
  const [logs, setLogs] = useState(null);
  const [groupedData, setGroupedData] = useState(null);
  const [uniqueUsers, setUniqueUsers] = useState(false);
  const [actionsActive, setActionsActive] = useState(true);
  const [selectedActions, setSelectedActions] = useState({});
  const [selectedUsers, setSelectedUsers] = useState({});
  const [filters, setFilters] = useState({
    username: { type: "multi-select" },
    action: { type: "multi-select" },
    timestamp: { type: "datetime" },
  });
  const [filterData, setFilterData] = useState([]);
  const [statItemData, setStatItemData] = useState({
    Total_Events: { value: 0, title: "Total Events" },
  });
  const [visible, setVisible] = useState(true);
  const [interval, setInterval] = useState("Week");

  // Buttons
  const editbtn = {
    label: "Edit",
    className: "btn btn-secondary",
  };
  const savebtn = {
    label: "Save",
    className: "btn btn-primary",
    onClick: () => HandleSave(),
  };
  const cancellbtn = {
    label: "Cancel",
    className: "btn btn-danger",
  };
  const reset = {
    label: "Reset",
    className: "btn btn-outline-secondary",
    onClick: () => {
      localStorage.removeItem("gridOptions");
      window.location.reload();
    },
  };

  const [buttons, setButtons] = useState([editbtn]);

  // Grid options
  const COMPONENT_MAP = {
    Chart,
    StatItem,
  };

  const gridDefOptions = {
    default: true,
    acceptWidgets: true,
    margin: 8,
    cellHeight: 60,
    column: Math.floor((window.innerWidth - 60) / 100),
    children: [
      {
        id: "Chart",
        h: 6,
        w: 8,
        minW: 4,
        minH: 5,
        content: JSON.stringify({
          name: "Chart",
          props: {},
        }),
      },
      {
        id: "StatItem0",
        h: 3,
        w: 2,
        minW: 1,
        minH: 2,
        content: JSON.stringify({
          name: "StatItem",
          props: { data_id: "Total_Events" },
        }),
      },
    ],
  };

  const [gridOptions, setGridOptions] = useState(() => {
    const savedOptions = localStorage.getItem("gridOptions");
    return savedOptions
      ? JSON.parse(savedOptions)
      : {
          users: { ...gridDefOptions, children: [...gridDefOptions.children] },
          actions: {
            ...gridDefOptions,
            children: [...gridDefOptions.children],
          },
        };
  });

  const fetchLogs = async () => {
    start();
    const result = await getUsage();
    stop();
    if (result.status === 200) {
      setLogs(result.data.logs);
    } else {
      addMessage({ type: "danger", text: "Error fetching logs" });
    }
  };

  // Fetch logs
  useEffect(() => {
    document.title = "Usage Dashboard";
    fetchLogs();
  }, []);

  // Set actions and users
  useEffect(() => {
    if (logs) {
      const actions = new Map();
      const users = new Map();
      logs.forEach((log) => {
        actions[log.action] = false;
        if (log.username) {
          users[log.username] = false;
        }
      });
      setSelectedActions(actions);
      setSelectedUsers(users);

      Object.keys(users).forEach((user, index) => {
        setStatItemData((prev) => {
          const newStatItemData = { ...prev };
          newStatItemData["user-" + user] = {
            value: filterData.filter((log) => log.username === user).length,
            title: user,
          };
          return newStatItemData;
        });
      });

      Object.keys(actions).forEach((action, index) => {
        setStatItemData((prev) => {
          const newStatItemData = { ...prev };
          newStatItemData["action-" + action] = {
            value: filterData.filter((log) => log.action === action).length,
            title: action,
          };
          return newStatItemData;
        });
      });
    }
  }, [logs]);

  // Default Widgets
  useEffect(() => {
    if (
      gridOptions &&
      Object.keys(selectedActions).length > 0 &&
      Object.keys(selectedUsers).length > 0
    ) {
      if (gridOptions.users.default) {
        const newUserOptions = { ...gridOptions.users };
        // for each User
        Object.keys(selectedUsers).forEach((user, index) => {
          const wid = {
            id: `StatUserItem${index}`,
            h: 3,
            w: 2,
            minW: 2,
            minH: 2,
            content: JSON.stringify({
              name: "StatItem",
              props: { data_id: "user-" + user },
            }),
          };
          newUserOptions.children.push(wid);
        });
        newUserOptions.default = false;
        setVisible(false);
        setGridOptions((prev) => ({ ...prev, users: newUserOptions }));
        setTimeout(() => {
          setVisible(true);
        }, 1);
      }

      if (gridOptions.actions.default) {
        const newActionOptions = { ...gridOptions.actions };
        // for each Action
        Object.keys(selectedActions).forEach((action, index) => {
          const wid = {
            id: `StatUserItem${index}`,
            h: 3,
            w: 2,
            minW: 2,
            minH: 2,
            content: JSON.stringify({
              name: "StatItem",
              props: { data_id: "action-" + action },
            }),
          };
          newActionOptions.children.push(wid);
        });
        newActionOptions.default = false;
        setVisible(false);
        setGridOptions((prev) => ({ ...prev, actions: newActionOptions }));
        setTimeout(() => {
          setVisible(true);
        }, 1);
      }
    }
  }, [gridOptions, selectedActions, selectedUsers]);

  // Filter data
  useEffect(() => {
    if (logs) {
      const filteredData = Filter_Data(filters, logs);
      setFilterData(filteredData);
    }
  }, [logs, filters]);

  // Date Filter
  useEffect(() => {
    if (filters) {
      const newFilters = { ...filters };
      const dateFilter = newFilters.timestamp;
      dateFilter.value = {};
      dateFilter.value.endDate = moment()
        .add(1, "minute")
        .format("YYYY-MM-DDTHH:mm");
      if (interval === "Day") {
        dateFilter.value.startDate = moment()
          .subtract(1, "day")
          .format("YYYY-MM-DDTHH:mm");
      } else if (interval === "Week") {
        dateFilter.value.startDate = moment()
          .subtract(7, "days")
          .format("YYYY-MM-DDTHH:mm");
      } else if (interval === "Month") {
        dateFilter.value.startDate = moment()
          .subtract(30, "days")
          .format("YYYY-MM-DDTHH:mm");
      } else if (interval === "All") {
        delete dateFilter.value;
      }
      setFilters(newFilters);
    }
  }, [interval]);

  // Process Data
  useEffect(() => {
    if (filterData) {
      let int = 30;
      if (interval === "Day") {
        int = 15;
      } else if (interval === "Week") {
        int = 60;
      } else if (interval === "Month") {
        int = 60 * 6;
      } else if (interval === "All") {
        const maxTimestamp = Math.max(
          ...filterData.map((log) => new Date(log.timestamp).getTime())
        );
        const minTimestamp = Math.min(
          ...filterData.map((log) => new Date(log.timestamp).getTime())
        );
        const diff = (maxTimestamp - minTimestamp) / (1000 * 60); // in minutes
        int = Math.ceil(diff / 100);
        if (int < 1) {
          int = 1;
        }
      }
      const groupedData = groupAndCountEvents(
        filterData,
        int,
        "2025-03-05T00:00:00Z",
        uniqueUsers
      );
      setGroupedData(groupedData);
      setStatItemData((prev) => {
        const newStatItemData = { ...prev };
        newStatItemData["Total_Events"].value = filterData.length;
        return newStatItemData;
      });

      setStatItemData((prev) => {
        const newStatItemData = { ...prev };
        Object.keys(selectedActions).forEach((action, index) => {
          newStatItemData["action-" + action] = {
            value: filterData.filter((log) => log.action === action).length,
            title: action,
          };
        });
        Object.keys(selectedUsers).forEach((user, index) => {
          newStatItemData["user-" + user] = {
            value: filterData.filter((log) => log.username === user).length,
            title: user,
          };
        });
        return newStatItemData;
      });
    }
  }, [filterData, uniqueUsers]);

  // Editting mode
  useEffect(() => {
    setVisible(false);
    if (editing) {
      document.documentElement.setAttribute("data-editing", "true");
      setGridOptionsActive((prevOptions) => {
        const newOptions = { ...prevOptions };
        newOptions.staticGrid = false;
        return newOptions;
      });
    } else {
      document.documentElement.setAttribute("data-editing", "false");
      setGridOptionsActive((prevOptions) => {
        const newOptions = { ...prevOptions };
        newOptions.staticGrid = true;
        return newOptions;
      });
    }
    setTimeout(() => {
      setVisible(true);
    }, 1);

    return () => {
      document.documentElement.removeAttribute("data-editing");
    };
  }, [editing]);

  // Actions
  useEffect(() => {
    setFilters((prev) => {
      const newFilters = { ...prev };
      const actionFilter = newFilters.action;
      actionFilter.value = Object.keys(selectedActions).filter(
        (action) => selectedActions[action]
      );
      if (actionFilter.value.length === 0) {
        delete actionFilter.value;
      }
      return newFilters;
    });
  }, [selectedActions, actionsActive]);

  // Users
  useEffect(() => {
    setFilters((prev) => {
      const newFilters = { ...prev };
      const userFilter = newFilters.username;
      userFilter.value = Object.keys(selectedUsers).filter(
        (user) => selectedUsers[user]
      );
      if (userFilter.value.length === 0) {
        delete userFilter.value;
      }
      return newFilters;
    });
  }, [selectedUsers, actionsActive]);

  const [gridOptionsActive, setGridOptionsActive] = useState(() => {
    if (gridOptions) {
      if (actionsActive) {
        return gridOptions.actions;
      } else {
        return gridOptions.users;
      }
    }
    return null;
  });

  // ActionsActive
  useEffect(() => {
    if (gridOptions) {
      setVisible(false);
      if (actionsActive) {
        setGridOptionsActive(gridOptions.actions);
      } else {
        setGridOptionsActive(gridOptions.users);
      }
      setTimeout(() => {
        setVisible(true);
      }, 1);
    }
  }, [actionsActive]);

  // ActionsActive 2
  useEffect(() => {
    if (gridOptions) {
      if (actionsActive) {
        setGridOptionsActive(gridOptions.actions);
      } else {
        setGridOptionsActive(gridOptions.users);
      }
    }
  }, [gridOptions]);

  // Save grid options to local storage
  useEffect(() => {
    if (gridOptions) {
      const newOptions = { ...gridOptions };
      newOptions.actions.staticGrid = true;
      newOptions.users.staticGrid = true;
      localStorage.setItem("gridOptions", JSON.stringify(newOptions));
    }
  }, [gridOptions]);

  const HandleSave = () => {
    if (!gsRef.current) {
      console.error("GridStack reference is not set.");
      return;
    }
    const newOptions = gsRef.current.saveOptions();
    newOptions.default = false;
    if (actionsActive) {
      setGridOptions((prev) => ({ ...prev, actions: newOptions }));
    } else {
      setGridOptions((prev) => ({ ...prev, users: newOptions }));
    }
  };

  return (
    <>
      <header className="fixed-header">
        <h1>Usage Dashboard</h1>
        <ButtonGroup
          buttons={buttons}
          divClassName="right"
          onButtonClick={() => {
            setButtons(() => {
              if (!editing) {
                return [reset, cancellbtn, savebtn];
              } else {
                return [editbtn];
              }
            });
            setTimeout(() => {
              setEditing((prev) => !prev);
            }, 1);
          }}
        />
      </header>
      <UsageFilters
        selectedActions={selectedActions}
        setSelectedActions={setSelectedActions}
        selectedUsers={selectedUsers}
        setSelectedUsers={setSelectedUsers}
        uniqueUsers={uniqueUsers}
        setUniqueUsers={setUniqueUsers}
        actionsActive={actionsActive}
        setActionsActive={setActionsActive}
        interval={interval}
        setInterval={setInterval}
      />
      <DataContext.Provider
        value={{
          chartData: groupedData,
          statItemData: statItemData,
          filters: filters,
        }}
      >
        {visible && (
          <GridStackC
            componentMap={COMPONENT_MAP}
            gridOptions={gridOptionsActive}
            ref={gsRef}
          />
        )}
      </DataContext.Provider>
    </>
  );
}
