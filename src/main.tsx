import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { setGlassTempo } from "./components/liquid-glass";
import "./index.css";
import { App } from "./App";

// Ritmo rápido y fluido (sin animaciones lentas o decorativas)
setGlassTempo("quick");

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
