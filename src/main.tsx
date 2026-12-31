import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { applyCmsTheme } from "./content";
import { applyDesign } from "./design/siteDesign";
import "./styles.css";

applyCmsTheme();
applyDesign();

const root = ReactDOM.createRoot(document.getElementById("root")!);
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);

// Inside a frame, the editor may be showing this page as a live preview.
if (window.parent !== window) void import("./cmsPreview").then(({ startPreview }) => startPreview(root));
