import * as React from "react";
// YOUR widget's router — the vendored memory-only fork.
import {
  MemoryRouter,
  Routes,
  Route,
  NavLink,
  useLocation,
} from "@tight/memory-router";

const navLinkStyle = ({ isActive }: { isActive: boolean }) => ({
  marginRight: 10,
  fontWeight: isActive ? 700 : 400,
  textDecoration: isActive ? "underline" : "none",
});

function WidgetInner() {
  // useLocation here resolves to the FORK's LocationContext (the nearest
  // router), never the host's react-router.
  const loc = useLocation();
  return (
    <div>
      <nav style={{ marginBottom: 8 }}>
        <NavLink to="/overview" style={navLinkStyle}>
          Overview
        </NavLink>
        <NavLink to="/details" style={navLinkStyle}>
          Details
        </NavLink>
      </nav>
      <div style={{ marginBottom: 8, fontSize: 13 }}>
        <code>
          widget(memory).useLocation = <b>{loc.pathname}</b>
        </code>
      </div>
      <Routes>
        <Route path="/overview" element={<p>📊 Widget overview</p>} />
        <Route path="/details" element={<p>🔎 Widget details</p>} />
      </Routes>
    </div>
  );
}

/**
 * The embeddable widget. It hosts its OWN navigation via a MemoryRouter and
 * never touches the browser URL / window.history — so it can't disturb the
 * host app's react-router navigation.
 */
export function EmbeddedWidget() {
  return (
    <div
      style={{
        background: "#f3e8ff",
        border: "1px solid #c4a3e8",
        borderRadius: 6,
        padding: 12,
        minWidth: 220,
      }}
    >
      <div style={{ fontWeight: 700, marginBottom: 6 }}>
        🧩 Your widget (@tight/memory-router)
      </div>
      <MemoryRouter initialEntries={["/overview"]}>
        <WidgetInner />
      </MemoryRouter>
    </div>
  );
}
