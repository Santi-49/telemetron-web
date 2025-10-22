import { createContext, useContext, useState, useEffect } from "react";
import { changeTheme } from "../api/api";
import { useAuth } from "./Auth/AuthContext";

/**
 * @typedef {'dark' | 'light'} Theme
 */

/**
 * @typedef {object} ThemeContextType
 * @property {Theme} theme - The current theme ('dark' or 'light').
 * @property {React.Dispatch<React.SetStateAction<Theme>>} setTheme - Function to set the theme.
 * @property {() => void} toggleTheme - Function to toggle the theme between 'dark' and 'light'.
 */

/**
 * React context for managing the application's theme.
 * @type {React.Context<ThemeContextType>}
 */
export const ThemeContext = createContext();

/**
 * Custom hook for accessing the theme context.
 * @returns {ThemeContextType} The theme context value.
 */
export const useTheme = () => useContext(ThemeContext);

/**
 * Provides the theme state to the application.
 * It manages the current theme, allows toggling it, and persists it to localStorage and the backend.
 * @param {object} props - The component props.
 * @param {React.ReactNode} props.children - The child components to be wrapped by the provider.
 * @returns {React.ReactElement} The ThemeProvider component.
 */
const ThemeProvider = ({ children }) => {
  const { user } = useAuth();
  const [theme, setTheme] = useState(
    () => localStorage.getItem("theme") || "dark"
  );

  useEffect(() => {
    localStorage.setItem("theme", theme);
  }, [theme]);

  /**
   * Toggles the theme between 'dark' and 'light'.
   * If a user is logged in, it also sends the new theme preference to the server.
   */
  function toggleTheme() {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    if (user) {
      changeTheme({ theme: newTheme });
    }
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeProvider;
