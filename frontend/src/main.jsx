import { watchUpdates } from "./appUpdates";
import { createRoot } from "react-dom/client";
import { StrictMode } from "react";
import App from "./App.jsx";

import { initializeTv } from "./navigation/tvMode";
import "./navigation/tv.css";
import "./styles/contentReveal.css";

document.getElementById("app-fonts").media = "all";
initializeTv();
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);

if (import.meta.env.PROD) {
  watchUpdates().catch((error) => console.warn("App update registration failed", error));
}
