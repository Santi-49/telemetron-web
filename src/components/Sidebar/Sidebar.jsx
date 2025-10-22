import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./Sidebar.css";
import ProtectedComponent from "../Auth/ProtectedComponent.jsx";
import { useAuth } from "../Auth/AuthContext.jsx";

/**
 * A collapsible sidebar component for application navigation.
 * It displays navigation links, highlights the active page based on the current route,
 * and conditionally renders links based on user authentication status using `ProtectedComponent`.
 * It also provides a logout function for authenticated users and a login link for guests.
 *
 * @returns {React.ReactElement} The Sidebar component.
 */
export default function Sidebar() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedOption, setSelectedOption] = useState("home");
  const location = useLocation();
  const navigate = useNavigate();
  const { logoutUser } = useAuth();

  useEffect(() => {
    const path = location.pathname.split("/")[1];
    setSelectedOption(path || "live");
  }, [location]);

  const handleToggle = () => {
    setIsExpanded(!isExpanded);
  };

  const handleSelect = (option, link) => {
    setSelectedOption(option);
  };

  const handleLogout = () => {
    logoutUser();
  };

  return (
    <div>
      <div className={`sidebar ${isExpanded ? "expanded" : ""}`}>
        <ul>
          <li id="toggle-btn" className="option" onClick={handleToggle}>
            <a href="#">
              <img className="icon" src="/ima/menu.svg" alt="Menu" />
              <span className="text">Menu</span>
            </a>
          </li>
        </ul>

        <ul>
          <Link to="/">
            <li
              id="live"
              className={`option ${
                selectedOption === "live" ? "selected" : ""
              }`}
              onClick={() => handleSelect("live")}
            >
              <img className="icon" src="/ima/live.svg" alt="live" />
              <span className="text">Stream</span>
            </li>
          </Link>
          <ProtectedComponent requiredAuthLevel={1}>
            <Link to="/sessions">
              <li
                id="sessions"
                className={`option ${
                  selectedOption === "sessions" ? "selected" : ""
                }`}
                onClick={() => handleSelect("sessions")}
              >
                <img className="icon" src="/ima/database.svg" alt="sessions" />
                <span className="text">Sessions</span>
              </li>
            </Link>
          </ProtectedComponent>
          <Link to="/settings">
            <li
              id="settings"
              className={`option ${
                selectedOption === "settings" ? "selected" : ""
              }`}
              onClick={() => handleSelect("settings")}
            >
              <img className="icon" src="/ima/settings.svg" alt="Settings" />
              <span className="text">Settings</span>
            </li>
          </Link>
          <ProtectedComponent requiredAuthLevel={3}>
            <Link to="/usage">
              <li
                id="usage"
                className={`option ${
                  selectedOption === "usage" ? "selected" : ""
                }`}
                onClick={() => handleSelect("usage")}
              >
                <img className="icon" src="/ima/stats.svg" alt="Stats" />
                <span className="text">Usage</span>
              </li>
            </Link>
          </ProtectedComponent>
          <Link to="/about">
            <li
              id="about"
              className={`option ${
                selectedOption === "about" ? "selected" : ""
              }`}
              onClick={() => handleSelect("about")}
            >
              <img className="icon" src="/ima/about.svg" alt="About" />
              <span className="text">About</span>
            </li>
          </Link>
        </ul>
        <ul id="logout">
          <ProtectedComponent requiredAuthLevel={1}>
            <a href="#" onClick={handleLogout}>
              <li
                className={`option ${
                  selectedOption === "logout" ? "selected" : ""
                }`}
                onClick={() => handleSelect("logout")}
              >
                <img className="icon" src="/ima/logout.svg" alt="Logout" />
                <span className="text">Logout</span>
              </li>
            </a>
          </ProtectedComponent>
          <ProtectedComponent requiredAuthLevel={-1}>
            <a href="#" onClick={handleLogout}>
              <li
                className={`option ${
                  selectedOption === "login" ? "selected" : ""
                }`}
                onClick={() => handleSelect("login")}
              >
                <img className="icon" src="/ima/account.svg" alt="Login" />
                <span className="text">Login</span>
              </li>
            </a>
          </ProtectedComponent>
        </ul>
      </div>
      <div className={`dummy ${isExpanded ? "expanded" : ""}`}></div>
    </div>
  );
}
