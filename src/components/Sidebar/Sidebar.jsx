import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./Sidebar.css";
import ProtectedComponent from "../Auth/ProtectedComponent.jsx";
import { useAuth } from "../Auth/AuthContext.jsx";

export default function Sidebar({ toggleTheme }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedOption, setSelectedOption] = useState("home");
  const location = useLocation();
  const navigate = useNavigate();
  const { logoutUser } = useAuth();

  useEffect(() => {
    const path = location.pathname.split("/")[1];
    setSelectedOption(path || "home");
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
              id="home"
              className={`option ${
                selectedOption === "home" ? "selected" : ""
              }`}
              onClick={() => handleSelect("home")}
            >
              <img className="icon" src="/ima/home.svg" alt="Home" />
              <span className="text">Home</span>
            </li>
          </Link>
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
          <Link to="/database">
            <li
              id="database"
              className={`option ${
                selectedOption === "database" ? "selected" : ""
              }`}
              onClick={() => handleSelect("database")}
            >
              <img className="icon" src="/ima/database.svg" alt="Database" />
              <span className="text">Database</span>
            </li>
          </Link>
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
        </ul>
        <ul id="logout">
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
        </ul>
      </div>
      <div className={`dummy ${isExpanded ? "expanded" : ""}`}></div>
    </div>
  );
}
