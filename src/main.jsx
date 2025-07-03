import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { MessageProvider } from "./components/FlashMessages/MessageContext";
import { LoadingProvider } from "./components/LoadingContext";
import ThemeProvider from "./components/ThemeContext";
import { AuthProvider } from "./components/Auth/AuthContext";
import "gridstack/dist/gridstack-all.js";


ReactDOM.createRoot(document.getElementById("root")).render(
  // <React.StrictMode>
  <BrowserRouter>
    <LoadingProvider>
      <MessageProvider>
        <AuthProvider>
          <ThemeProvider>
            <App />
          </ThemeProvider>
        </AuthProvider>
      </MessageProvider>
    </LoadingProvider>
  </BrowserRouter>
  // </React.StrictMode>
);
