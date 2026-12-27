import { NavLink, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import "./App.css";

import SetupPage from "./pages/SetupPage";
import ItemsManagementPage from "./pages/ItemsManagementPage";
import HarvestManagementPage from "./pages/HarvestManagementPage";
import BinStoragePage from "./pages/BinStoragePage";
import PackingUnpackingManagementPage from "./pages/PackingUnpackingManagementPage";
import LabelCheckPage from "./pages/LabelCheckPage";
import MappedReport from "./components/MappedReport";
import { loadSettings, onSettingsChange } from "./store/settingsStore";

export default function App() {
  const [settings, setSettings] = useState(() => loadSettings());
  const hasSetup = !!settings?.proxyUrl;

  useEffect(() => {
    return onSettingsChange((s) => setSettings(s));
  }, []);

  return (
    <div className="app-layout">
      <header className="app-header">
        <div className="app-title">QR Sheets App</div>

        <nav className="app-tabs">
          <NavLink className={({ isActive }) => "tab" + (isActive ? " tab-active" : "")} to="/items">
            Item Management
          </NavLink>

          <NavLink className={({ isActive }) => "tab" + (isActive ? " tab-active" : "")} to="/harvest">
            Harvest Management
          </NavLink>

          <NavLink className={({ isActive }) => "tab" + (isActive ? " tab-active" : "")} to="/storage">
            Bin Storage
          </NavLink>

          <NavLink className={({ isActive }) => "tab" + (isActive ? " tab-active" : "")} to="/packing">
            Packing / Unpacking
          </NavLink>

          <NavLink className={({ isActive }) => "tab" + (isActive ? " tab-active" : "")} to="/label-check">
            Label Check
          </NavLink>

          <NavLink className={({ isActive }) => "tab" + (isActive ? " tab-active" : "")} to="/setup">
            Setup
          </NavLink>
        </nav>
      </header>

      <main className="app-main">
        <Routes>
          <Route path="/" element={<Navigate to={hasSetup ? "/items" : "/setup"} replace />} />
          <Route path="/setup" element={<SetupPage />} />

          <Route
            path="/items/*"
            element={hasSetup ? <ItemsManagementPage /> : <Navigate to="/setup" replace />}
          />

          <Route
            path="/harvest"
            element={hasSetup ? <MappedReport key="harvest" group="harvest"><HarvestManagementPage /></MappedReport> : <Navigate to="/setup" replace />}
          />

          <Route
            path="/storage"
            element={hasSetup ? <MappedReport key="storage" group="storage"><BinStoragePage /></MappedReport> : <Navigate to="/setup" replace />}
          />

          <Route
            path="/packing"
            element={hasSetup ? <MappedReport key="packing" group="packing"><PackingUnpackingManagementPage /></MappedReport> : <Navigate to="/setup" replace />}
          />

          <Route
            path="/label-check"
            element={hasSetup ? <MappedReport key="label" group="label"><LabelCheckPage /></MappedReport> : <Navigate to="/setup" replace />}
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
