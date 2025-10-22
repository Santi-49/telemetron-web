import React, { useContext, useState, useEffect } from "react";
import { MessageContext } from "./components/FlashMessages/MessageContext.jsx";
import { Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar/Sidebar";
import FlashMessages from "./components/FlashMessages/FlashMessages";
import { About, Settings, Privacy, CookiePolicy } from "./pages/core";
import Sessions from "./pages/web/Sessions.jsx";
import Session from "./pages/web/Session.jsx";
import NewSession from "./pages/web/NewSession.jsx";
import { Change_Password } from "./pages/core";
import "./App.css";
import Edit_Details from "./pages/core/Settings/Edit";
import Users from "./pages/core/Settings/Manage_Users";
import Logs from "./pages/core/Settings/Logs";
import Devices from "./pages/web/Settings/Devices";
import Tracks from "./pages/web/Settings/Tracks";
import Track from "./pages/web/Settings/Track.jsx";
import NewTrack from "./pages/web/Settings/NewTrack.jsx";
import LiveSession from "./pages/web/LiveSession/LiveSession.jsx";
import Login from "./pages/core/Login";
import { setGlobalAddMessage } from "./api/api";
import ProtectedRoute from "./components/Auth/ProtectedRoute";
import EditUser from "./pages/core/Settings/EditUser";
import AddUser from "./pages/core/Settings/AddUser.jsx";
import Usage from "./pages/core/Usage/Usage.jsx";
import { ThemeContext } from "./components/ThemeContext";
import { CookieConsentProvider } from "./components/CookieConsent/CookieConsent";

/**
 * The root component of the application.
 * It sets up the main routing structure, including public routes and protected routes
 * that are nested within a layout containing the `Sidebar`. It also initializes
 * the global theme, flash messages, and cookie consent providers.
 *
 * @returns {React.ReactElement} The main App component.
 */
export default function App() {
  const { theme, setTheme, toggleTheme } = useContext(ThemeContext);
  const { messages, setMessages, addMessage } = useContext(MessageContext);
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    document.body.setAttribute("data-bs-theme", theme);
    const link = document.querySelector("link[rel*='icon']");
    if (link) {
      // Use public directory path for icons
      const newIcon = theme === "light" ? "icon-light.ico" : "icon-dark.ico";
      link.href = newIcon; // Remove the leading slash to make it relative to the base URL
    }

    // Set the global addMessage function
    setGlobalAddMessage(addMessage);
  }, [theme]);

  return (
    <CookieConsentProvider>
      <div className="horizontal">
        {messages.length > 0 && (
          <div className="flash-messages">
            <FlashMessages messages={messages} setMessages={setMessages} />
          </div>
        )}
        <Routes>
          <Route path="/login" element={<Login changeTheme={setTheme} />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/cookie-policy" element={<CookiePolicy />} />
          <Route
            path="*"
            element={
              <React.Fragment>
                <Sidebar />
                <div className="content">
                  <Routes>
                    <Route path="/" element={<LiveSession />} />
                    <Route path="/about" element={<About />} />
                    <Route
                      path="/sessions"
                      element={
                        <ProtectedRoute requiredAuthLevel={2} redirectTo="/">
                          <Sessions />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/session/new"
                      element={
                        <ProtectedRoute requiredAuthLevel={3} redirectTo="/sessions">
                          <NewSession />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/sessions/:id"
                      element={
                        <ProtectedRoute requiredAuthLevel={2} redirectTo="/sessions">
                          <Session />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/settings"
                      element={<Settings toggleTheme={toggleTheme} />}
                    />
                    <Route
                      path="/settings/change-password"
                      element={
                        <ProtectedRoute
                          requiredAuthLevel={1}
                          redirectTo="/settings"
                        >
                          <Change_Password />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/settings/edit-details"
                      element={
                        <ProtectedRoute
                          requiredAuthLevel={1}
                          redirectTo="/settings"
                        >
                          <Edit_Details />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/settings/users"
                      element={
                        <ProtectedRoute requiredAuthLevel={3} redirectTo="/settings">
                          <Users />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/settings/users/edit/:id"
                      element={
                        <ProtectedRoute requiredAuthLevel={3} redirectTo="/settings/users">
                          <EditUser />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/settings/users/add"
                      element={
                        <ProtectedRoute requiredAuthLevel={3} redirectTo="/settings/users">
                          <AddUser />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/settings/logs"
                      element={
                        <ProtectedRoute
                          requiredAuthLevel={4}
                          redirectTo="/settings"
                        >
                          <Logs />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/settings/devices"
                      element={
                        <ProtectedRoute
                          requiredAuthLevel={2}
                          redirectTo="/settings"
                        >
                          <Devices />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/settings/tracks"
                      element={
                        <ProtectedRoute
                          requiredAuthLevel={4}
                          redirectTo="/settings"
                        >
                          <Tracks />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/settings/track/:id"
                      element={
                        <ProtectedRoute
                          requiredAuthLevel={3}
                          redirectTo="/settings/track"
                        >
                          <Track />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/settings/tracks/new"
                      element={
                        <ProtectedRoute
                          requiredAuthLevel={3}
                          redirectTo="/settings/track"
                        >
                          <NewTrack />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/usage"
                      element={
                        <ProtectedRoute requiredAuthLevel={3} redirectTo="/">
                          <Usage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/*"
                      element={
                        <header>
                          <h1>404 Not Found</h1>
                        </header>
                      }
                    />
                  </Routes>
                </div>
              </React.Fragment>
            }
          />
        </Routes>
      </div>
    </CookieConsentProvider>
  );
}
