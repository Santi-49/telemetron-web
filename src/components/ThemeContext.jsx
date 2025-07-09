import { createContext, useContext, useState, useEffect } from "react";
import { changeTheme } from "../api/api";
import { useAuth } from "./Auth/AuthContext";

// Create and export the context
export const ThemeContext = createContext();

// Export useTheme hook for easier context consumption
export const useTheme = () => useContext(ThemeContext);

// Export the provider component as default export
const ThemeProvider = ({ children }) => {
  const { user } = useAuth();
  const [theme, setTheme] = useState(
    () => localStorage.getItem("theme") || "dark"
  );

  useEffect(() => {
    localStorage.setItem("theme", theme);
  }, [theme]);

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
