import React, { createContext, useContext, useState, useEffect } from "react";
import NProgress from "nprogress";
import "nprogress/nprogress.css"; // Import default styles
import "./LoadingContext.css"; // Import custom styles for z-index

// Optional NProgress settings
NProgress.configure({
  showSpinner: false,
  trickleSpeed: 200,
  parent: "body", // Ensure it's attached to body for proper z-index control
});

const LoadingContext = createContext();

/**
 * Provides a loading state context to the application.
 * It uses NProgress to display a progress bar when loading operations are active.
 * @param {object} props - The component props.
 * @param {React.ReactNode} props.children - The child components to be wrapped by the provider.
 * @returns {React.ReactElement} The LoadingProvider component.
 */
export function LoadingProvider({ children }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (count > 0) {
      NProgress.start();
    } else {
      NProgress.done();
    }
  }, [count]);

  const start = () => setCount((c) => c + 1);
  const stop = () => setCount((c) => Math.max(0, c - 1));

  return (
    <LoadingContext.Provider value={{ start, stop }}>
      {children}
    </LoadingContext.Provider>
  );
}

/**
 * Custom hook for accessing the loading context.
 * Provides `start` and `stop` functions to control the loading indicator.
 * @returns {{start: function, stop: function}} An object with functions to control the loading state.
 */
export function useLoading() {
  return useContext(LoadingContext);
}
