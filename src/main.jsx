import React from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import App from "./App";
import { ActiveCaseProvider, HistoryProvider, MetaProvider } from "./context/AppState";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <HashRouter>
    <MetaProvider>
      <HistoryProvider>
        <ActiveCaseProvider>
          <App />
        </ActiveCaseProvider>
      </HistoryProvider>
    </MetaProvider>
  </HashRouter>
);
