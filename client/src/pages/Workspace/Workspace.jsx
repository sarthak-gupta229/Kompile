import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import GridComponent from "../../components/GridComponent";
import Navbar from "../../components/Navbar";
import WorkspaceSidebar from "./WorkspaceSidebar";

import "./workspace-theme.css";

const themeKey = "kompile.workspace.theme";

function readLightMode() {
  try {
    return localStorage.getItem(themeKey) === "light";
  } catch {
    return false;
  }
}

export default function Workspace() {
  const [collapsed, setCollapsed] = useState(false);

  const [light, setLight] = useState(readLightMode);

  function toggleTheme() {
    setLight(!light);
    try {
      localStorage.setItem(themeKey, light ? "dark" : "light");
    } catch {
      // Keep the switch usable when browser storage is disabled.
    }
  }

  return (
    <GridComponent className={light ? "workspace-light" : undefined}>
      <Navbar light={light} onToggleTheme={toggleTheme} />

      <div className="flex min-h-screen pt-[72px] max-xl:flex-col">
        <WorkspaceSidebar collapsed={collapsed} setCollapsed={setCollapsed} />

        <main
          className="flex-1 transition-all duration-300 p-8 text-white max-xl:min-w-0 max-xl:p-5 max-sm:p-3 xl:ml-[var(--workspace-sidebar-width)]"
          style={{ "--workspace-sidebar-width": collapsed ? "68px" : "240px" }}
        >
          <Outlet />
        </main>
      </div>
    </GridComponent>
  );
}
