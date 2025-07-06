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

export function useLoading() {
  return useContext(LoadingContext);
}
