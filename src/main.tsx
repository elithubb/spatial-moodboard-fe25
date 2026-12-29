/**
 * Startpunkt för React-applikationen (Spatial Moodboard).
 * Monterar rotkomponenten <App /> och laddar global Tailwind-stil.
 */

import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
