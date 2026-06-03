import * as React from "react";
// THE CUSTOMER'S router — the real, unmodified `react-router` from npm.
// It drives the actual browser URL via window.history.
import {
  BrowserRouter,
  Routes,
  Route,
  Outlet,
  NavLink,
  useLocation,
} from "react-router";

import { EmbeddedWidget } from "./EmbeddedWidget";

const navLinkStyle = ({ isActive }: { isActive: boolean }) => ({
  marginRight: 12,
  fontWeight: isActive ? 700 : 400,
  textDecoration: isActive ? "underline" : "none",
});

/**
 * The host app's layout (customer code). Its nav uses real react-router, so
 * clicking it changes the real browser URL. The widget lives in a persistent
 * sidebar, so it stays mounted as the host navigates — letting you see that
 * host navigation does NOT reset or move the widget's memory location.
 */
function HostLayout() {
  // useLocation here resolves to react-router's LocationContext (a DIFFERENT
  // module/context than the widget's), and reflects the real URL.
  const loc = useLocation();
  return (
    <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
      <div style={{ flex: 1 }}>
        <div
          style={{
            fontWeight: 700,
            marginBottom: 6,
            color: "#1d4ed8",
          }}
        >
          🌐 Customer host app (real react-router · BrowserRouter)
        </div>
        <nav style={{ marginBottom: 8 }}>
          <NavLink to="/" end style={navLinkStyle}>
            Home
          </NavLink>
          <NavLink to="/reports" style={navLinkStyle}>
            Reports
          </NavLink>
          <NavLink to="/settings" style={navLinkStyle}>
            Settings
          </NavLink>
        </nav>
        <div style={{ marginBottom: 8, fontSize: 13 }}>
          <code>
            host(react-router).useLocation = <b>{loc.pathname}</b>{" "}
            (drives the URL ↑)
          </code>
        </div>
        <div
          style={{
            background: "#eff6ff",
            border: "1px solid #bfdbfe",
            borderRadius: 6,
            padding: 12,
          }}
        >
          <Outlet />
        </div>
      </div>

      {/* The embedded widget — persistent across host navigation. */}
      <aside>
        <EmbeddedWidget />
      </aside>
    </div>
  );
}

export function CrossPackageDemo() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HostLayout />}>
          <Route index element={<p>🏠 Host: Home</p>} />
          <Route path="reports" element={<p>📈 Host: Reports</p>} />
          <Route path="settings" element={<p>⚙️ Host: Settings</p>} />
          <Route path="*" element={<p>Host: not found</p>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
