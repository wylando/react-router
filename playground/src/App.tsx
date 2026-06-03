import * as React from "react";
import {
  MemoryRouter,
  Routes,
  Route,
  Outlet,
  NavLink,
  Link,
  useLocation,
  useNavigate,
  createMemoryRouter,
} from "@tight/memory-router";
import { RouterProvider } from "@tight/memory-router/dom";
import { CrossPackageDemo } from "./CrossPackageDemo";

/* ------------------------------------------------------------------ *
 * Shared UI helpers
 * ------------------------------------------------------------------ */

const navLinkStyle = ({ isActive }: { isActive: boolean }) => ({
  marginRight: 12,
  fontWeight: isActive ? 700 : 400,
  textDecoration: isActive ? "underline" : "none",
});

/** Reads the location of whatever router it is rendered under. */
function LocationReadout({ label }: { label: string }) {
  const loc = useLocation();
  return (
    <code style={{ fontSize: 13 }}>
      {label}.useLocation().pathname = <b>{loc.pathname}</b>
      {loc.search}
      {loc.hash}
    </code>
  );
}

/** Lives OUTSIDE every router. Proves memory routing never touches the URL. */
function BrowserStateBanner() {
  const [, force] = React.useReducer((n) => n + 1, 0);
  React.useEffect(() => {
    const id = setInterval(force, 400);
    return () => clearInterval(id);
  }, []);
  return (
    <div
      style={{
        position: "sticky",
        top: 0,
        background: "#111",
        color: "#0f0",
        padding: "8px 12px",
        fontFamily: "monospace",
        fontSize: 13,
        zIndex: 10,
      }}
    >
      window.location.href = {window.location.href}
      {"  |  "}
      window.history.length = {window.history.length}
      {"  ← should NOT change as you navigate inside the routers"}
    </div>
  );
}

function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section
      style={{
        border: "1px solid #ccc",
        borderRadius: 8,
        padding: 16,
        margin: "16px 0",
      }}
    >
      <h2 style={{ marginTop: 0 }}>{title}</h2>
      {children}
    </section>
  );
}

/* ------------------------------------------------------------------ *
 * Demo 1 — Declarative nested MemoryRouters
 * Outer = app shell / navbar.  Inner = an embedded widget with its own
 * in-session navigation.  Inner navigation must not move the outer router.
 * ------------------------------------------------------------------ */

function InnerWidgetRouter() {
  // A self-contained inner router (e.g. an embedded breadcrumb / sub-view).
  return (
    <MemoryRouter initialEntries={["/tab-a"]}>
      <div
        style={{ background: "#f5f5ff", padding: 12, borderRadius: 6 }}
      >
        <strong>Embedded widget (its own MemoryRouter)</strong>
        <nav style={{ margin: "8px 0" }}>
          <NavLink to="/tab-a" style={navLinkStyle}>
            Tab A
          </NavLink>
          <NavLink to="/tab-b" style={navLinkStyle}>
            Tab B
          </NavLink>
          {/* relative link resolves within THIS inner router */}
          <Link to="../tab-b">relative ../tab-b</Link>
        </nav>
        <div style={{ marginBottom: 8 }}>
          <LocationReadout label="inner" />
        </div>
        <Routes>
          <Route path="/tab-a" element={<p>📄 Tab A content</p>} />
          <Route path="/tab-b" element={<p>📁 Tab B content</p>} />
        </Routes>
      </div>
    </MemoryRouter>
  );
}

function Shell() {
  return (
    <div>
      <nav style={{ marginBottom: 8 }}>
        <NavLink to="/home" style={navLinkStyle}>
          Home
        </NavLink>
        <NavLink to="/widget" style={navLinkStyle}>
          Widget page
        </NavLink>
      </nav>
      <div style={{ marginBottom: 12 }}>
        <LocationReadout label="outer" />
      </div>
      <Outlet />
    </div>
  );
}

function DeclarativeNestedDemo() {
  return (
    <Card title="Demo 1 — Declarative nested MemoryRouters">
      <p style={{ color: "#555" }}>
        Navigate the inner widget's tabs: the <code>inner</code> location
        changes while the <code>outer</code> location (and the browser URL
        above) stay put.
      </p>
      <MemoryRouter initialEntries={["/home"]}>
        <Routes>
          <Route element={<Shell />}>
            <Route path="/home" element={<p>🏠 Home page</p>} />
            <Route path="/widget" element={<InnerWidgetRouter />} />
          </Route>
        </Routes>
      </MemoryRouter>
    </Card>
  );
}

/* ------------------------------------------------------------------ *
 * Demo 2 — Data mode (createMemoryRouter + RouterProvider), nested.
 * Two independent data routers; the inner one is rendered by a route of
 * the outer one.  Navigating the inner router leaves the outer untouched.
 * ------------------------------------------------------------------ */

function InnerDataView() {
  const loc = useLocation();
  const navigate = useNavigate();
  return (
    <div style={{ background: "#f5fff5", padding: 12, borderRadius: 6 }}>
      <strong>Inner data router</strong> —{" "}
      <code>
        loader said: <b>{loc.pathname}</b>
      </code>
      <div style={{ marginTop: 8 }}>
        <button onClick={() => navigate("/detail")}>go /detail</button>{" "}
        <button onClick={() => navigate("/")}>go /</button>
      </div>
    </div>
  );
}

const innerDataRouter = createMemoryRouter(
  [
    { path: "/", element: <InnerDataView /> },
    { path: "/detail", element: <InnerDataView /> },
  ],
  { initialEntries: ["/"] },
);

function OuterDataShell() {
  const loc = useLocation();
  const navigate = useNavigate();
  return (
    <div>
      <div style={{ marginBottom: 8 }}>
        <code>
          outer data router pathname = <b>{loc.pathname}</b>
        </code>
      </div>
      <button onClick={() => navigate("/page")}>outer → /page</button>{" "}
      <button onClick={() => navigate("/")}>outer → /</button>
      <div style={{ marginTop: 12 }}>
        <Outlet />
      </div>
    </div>
  );
}

const outerDataRouter = createMemoryRouter(
  [
    {
      element: <OuterDataShell />,
      children: [
        { path: "/", element: <p>outer home</p> },
        { path: "/page", element: <RouterProvider router={innerDataRouter} /> },
      ],
    },
  ],
  { initialEntries: ["/"] },
);

function DataNestedDemo() {
  return (
    <Card title="Demo 2 — Data mode: nested createMemoryRouter + RouterProvider">
      <p style={{ color: "#555" }}>
        Go to <code>/page</code> on the outer router to mount the inner data
        router, then navigate the inner one — the two router states are fully
        independent.
      </p>
      <RouterProvider router={outerDataRouter} />
    </Card>
  );
}

/* ------------------------------------------------------------------ */

export function App() {
  return (
    <div style={{ fontFamily: "system-ui, sans-serif" }}>
      <BrowserStateBanner />
      <div style={{ maxWidth: 760, margin: "0 auto", padding: "0 16px 48px" }}>
        <h1>@tight/memory-router playground</h1>
        <p style={{ color: "#555" }}>
          Vendored fork imported via <code>@tight/memory-router</code> (aliased
          to <code>./router</code> in <code>vite.config.ts</code>). Open the
          console — there should be no errors about nesting routers.
        </p>
        <DeclarativeNestedDemo />
        <DataNestedDemo />
        <Card title="Demo 3 — Cross-package: customer's react-router hosting your widget">
          <p style={{ color: "#555" }}>
            The host app uses the <b>real</b> <code>react-router</code> (
            <code>BrowserRouter</code>, drives the URL banner above). Your widget
            uses <code>@tight/memory-router</code>. Click <b>host</b> nav → the
            URL changes, the widget is untouched. Click <b>widget</b> nav → the
            widget changes, the URL and host location are untouched. They never
            interfere because the distinct package name gives each its own React
            context.
          </p>
          <CrossPackageDemo />
        </Card>
      </div>
    </div>
  );
}
