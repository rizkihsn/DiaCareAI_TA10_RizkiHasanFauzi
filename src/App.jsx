import { Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { useEffect } from "react";
import Shell, { MetaGate, Page } from "./components/layout/Shell";
import Dashboard from "./pages/Dashboard";
import Predict from "./pages/Predict";
import HistoryPage from "./pages/HistoryPage";
import Performance from "./pages/Performance";
import DatasetPage from "./pages/DatasetPage";
import About from "./pages/About";

export default function App() {
  const location = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  return (
    <Shell>
      <MetaGate>
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<Page><Dashboard /></Page>} />
            <Route path="/predict" element={<Page><Predict /></Page>} />
            <Route path="/history" element={<Page><HistoryPage /></Page>} />
            <Route path="/performance" element={<Page><Performance /></Page>} />
            <Route path="/dataset" element={<Page><DatasetPage /></Page>} />
            <Route path="/about" element={<Page><About /></Page>} />
            <Route path="*" element={<Page><Dashboard /></Page>} />
          </Routes>
        </AnimatePresence>
      </MetaGate>
    </Shell>
  );
}
