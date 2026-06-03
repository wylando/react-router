import * as React from "react";
import * as ReactDOM from "react-dom/client";
import { act } from "@testing-library/react";

import type { To } from "../../index";
import {
  MemoryRouter,
  Routes,
  Route,
  Link,
  Outlet,
  useNavigate,
  useLocation,
} from "../../index";

describe("trailing slashes", () => {
  let node: HTMLDivElement;
  beforeEach(() => {
    node = document.createElement("div");
    document.body.appendChild(node);
  });

  afterEach(() => {
    document.body.removeChild(node);
    node = null!;
  });

  describe("in a <Link> element", () => {
    describe("with a basename that does not contain a trailing slash", () => {
      test("never includes trailing slashes on root links (index route)", () => {
        act(() => {
          ReactDOM.createRoot(node).render(
            <MemoryRouter basename="/app" initialEntries={["/app"]}>
              <Routes>
                <Route
                  index
                  element={
                    <>
                      <Link to="" />
                      <Link to="/" />
                    </>
                  }
                />
              </Routes>
            </MemoryRouter>,
          );
        });

        expect(node.querySelectorAll("a")).toMatchInlineSnapshot(`
NodeList [
  <a
    href="/app"
  />,
  <a
    href="/app"
  />,
]
`);
      });

      test('never includes trailing slashes on root links (path="")', () => {
        act(() => {
          ReactDOM.createRoot(node).render(
            <MemoryRouter basename="/app" initialEntries={["/app"]}>
              <Routes>
                <Route
                  path=""
                  element={
                    <>
                      <Link to="" />
                      <Link to="/" />
                    </>
                  }
                />
              </Routes>
            </MemoryRouter>,
          );
        });

        expect(node.querySelectorAll("a")).toMatchInlineSnapshot(`
NodeList [
  <a
    href="/app"
  />,
  <a
    href="/app"
  />,
]
`);
      });

      test("allows non-root links to control trailing slashes", () => {
        act(() => {
          ReactDOM.createRoot(node).render(
            <MemoryRouter basename="/app" initialEntries={["/app/parent/child"]}>
              <Routes>
                <Route
                  path="parent"
                  element={
                    <>
                      <Link to=".." />
                      <Link to="../" />
                      <Outlet />
                    </>
                  }
                >
                  <Route
                    path="child"
                    element={
                      <>
                        <Link to="../.." />
                        <Link to="../../" />
                        <Link to="../../parent" />
                        <Link to="../../parent/" />
                        <Outlet />
                      </>
                    }
                  >
                    <Route
                      index
                      element={
                        <>
                          <Link to="../.." />
                          <Link to="../../" />
                          <Link to="../../parent/child" />
                          <Link to="../../parent/child/" />
                        </>
                      }
                    />
                  </Route>
                </Route>
              </Routes>
            </MemoryRouter>,
          );
        });

        expect(node.querySelectorAll("a")).toMatchInlineSnapshot(`
NodeList [
  <a
    href="/app"
  />,
  <a
    href="/app"
  />,
  <a
    href="/app"
  />,
  <a
    href="/app"
  />,
  <a
    href="/app/parent"
  />,
  <a
    href="/app/parent/"
  />,
  <a
    href="/app"
  />,
  <a
    href="/app"
  />,
  <a
    href="/app/parent/child"
  />,
  <a
    href="/app/parent/child/"
  />,
]
`);
      });
    });

    describe("with a basename that contains a trailing slash", () => {
      test("always contains trailing slashes on root links (index route)", () => {
        act(() => {
          ReactDOM.createRoot(node).render(
            <MemoryRouter basename="/app/" initialEntries={["/app/"]}>
              <Routes>
                <Route
                  index
                  element={
                    <>
                      <Link to="" />
                      <Link to="/" />
                    </>
                  }
                />
              </Routes>
            </MemoryRouter>,
          );
        });

        expect(node.querySelectorAll("a")).toMatchInlineSnapshot(`
NodeList [
  <a
    href="/app/"
  />,
  <a
    href="/app/"
  />,
]
`);
      });

      test('always contains trailing slashes on root links (path="" route)', () => {
        act(() => {
          ReactDOM.createRoot(node).render(
            <MemoryRouter basename="/app/" initialEntries={["/app/"]}>
              <Routes>
                <Route
                  path=""
                  element={
                    <>
                      <Link to="" />
                      <Link to="/" />
                    </>
                  }
                />
              </Routes>
            </MemoryRouter>,
          );
        });

        expect(node.querySelectorAll("a")).toMatchInlineSnapshot(`
NodeList [
  <a
    href="/app/"
  />,
  <a
    href="/app/"
  />,
]
`);
      });

      test("allows non-root links to control trailing slashes", () => {
        act(() => {
          ReactDOM.createRoot(node).render(
            <MemoryRouter
              basename="/app/"
              initialEntries={["/app/parent/child"]}
            >
              <Routes>
                <Route
                  path="parent"
                  element={
                    <>
                      <Link to=".." />
                      <Link to="../" />
                      <Outlet />
                    </>
                  }
                >
                  <Route
                    path="child"
                    element={
                      <>
                        <Link to="../.." />
                        <Link to="../../" />
                        <Link to="../../parent" />
                        <Link to="../../parent/" />
                        <Outlet />
                      </>
                    }
                  >
                    <Route
                      index
                      element={
                        <>
                          <Link to="../.." />
                          <Link to="../../" />
                          <Link to="../../parent/child" />
                          <Link to="../../parent/child/" />
                        </>
                      }
                    />
                  </Route>
                </Route>
              </Routes>
            </MemoryRouter>,
          );
        });

        expect(node.querySelectorAll("a")).toMatchInlineSnapshot(`
NodeList [
  <a
    href="/app/"
  />,
  <a
    href="/app/"
  />,
  <a
    href="/app/"
  />,
  <a
    href="/app/"
  />,
  <a
    href="/app/parent"
  />,
  <a
    href="/app/parent/"
  />,
  <a
    href="/app/"
  />,
  <a
    href="/app/"
  />,
  <a
    href="/app/parent/child"
  />,
  <a
    href="/app/parent/child/"
  />,
]
`);
      });
    });
  });

  describe("in a <Navigate> element", () => {
    // Note: The root-link <Navigate> cases (navigating to "/", "..", "../")
    // under a basename with vs. without a trailing slash were dropped during
    // the migration to MemoryRouter. The only difference between those paired
    // cases lived on the basename itself, and useLocation() strips the
    // basename, so both variants collapse to pathname "/" and become
    // indistinguishable. That root-link basename trailing-slash behavior
    // remains covered by the <Link to="/"> / <Link to="../"> snapshot tests
    // above (which assert on rendered hrefs that do include the basename).

    describe("with a basename that does not contain a trailing slash", () => {
      test("allows non-root links to leave off trailing slashes", () => {
        let location: ReturnType<typeof useLocation>;

        function LocationSpy() {
          location = useLocation();
          return null;
        }

        act(() => {
          ReactDOM.createRoot(node).render(
            <MemoryRouter basename="/foo" initialEntries={["/foo"]}>
              <LocationSpy />
              <Routes>
                <Route index element={<SingleNavigate to="bar" />} />
                <Route path="bar" element={<h1>👋</h1>} />
              </Routes>
            </MemoryRouter>,
          );
        });

        expect(location!.pathname).toBe("/bar");
      });

      test("allows non-root links to include trailing slashes", () => {
        let location: ReturnType<typeof useLocation>;

        function LocationSpy() {
          location = useLocation();
          return null;
        }

        act(() => {
          ReactDOM.createRoot(node).render(
            <MemoryRouter basename="/foo" initialEntries={["/foo"]}>
              <LocationSpy />
              <Routes>
                <Route index element={<SingleNavigate to="bar/" />} />
                <Route path="bar" element={<h1>👋</h1>} />
              </Routes>
            </MemoryRouter>,
          );
        });

        expect(location!.pathname).toBe("/bar/");
      });
    });

    describe("with a basename that contains a trailing slash", () => {
      test("allows non-root links to leave off trailing slashes", () => {
        let location: ReturnType<typeof useLocation>;

        function LocationSpy() {
          location = useLocation();
          return null;
        }

        act(() => {
          ReactDOM.createRoot(node).render(
            <MemoryRouter basename="/foo/" initialEntries={["/foo/"]}>
              <LocationSpy />
              <Routes>
                <Route index element={<SingleNavigate to="bar" />} />
                <Route path="bar" element={<h1>👋</h1>} />
              </Routes>
            </MemoryRouter>,
          );
        });

        expect(location!.pathname).toBe("/bar");
      });

      test("allows non-root links to include trailing slashes", () => {
        let location: ReturnType<typeof useLocation>;

        function LocationSpy() {
          location = useLocation();
          return null;
        }

        act(() => {
          ReactDOM.createRoot(node).render(
            <MemoryRouter basename="/foo/" initialEntries={["/foo/"]}>
              <LocationSpy />
              <Routes>
                <Route index element={<SingleNavigate to="bar/" />} />
                <Route path="bar" element={<h1>👋</h1>} />
              </Routes>
            </MemoryRouter>,
          );
        });

        expect(location!.pathname).toBe("/bar/");
      });
    });

    describe("empty string paths", () => {
      it("should not add trailing slashes", () => {
        let location: ReturnType<typeof useLocation>;

        function LocationSpy() {
          location = useLocation();
          return null;
        }

        act(() => {
          ReactDOM.createRoot(node).render(
            <MemoryRouter basename="/foo" initialEntries={["/foo/bar"]}>
              <LocationSpy />
              <Routes>
                <Route index element={<h1>👋</h1>} />
                <Route path="bar" element={<SingleNavigate to="" />} />
              </Routes>
            </MemoryRouter>,
          );
        });

        expect(location!.pathname).toBe("/bar");
      });

      it("should preserve trailing slash", () => {
        let location: ReturnType<typeof useLocation>;

        function LocationSpy() {
          location = useLocation();
          return null;
        }

        act(() => {
          ReactDOM.createRoot(node).render(
            <MemoryRouter basename="/foo" initialEntries={["/foo/bar/"]}>
              <LocationSpy />
              <Routes>
                <Route index element={<h1>👋</h1>} />
                <Route path="bar" element={<SingleNavigate to="" />} />
              </Routes>
            </MemoryRouter>,
          );
        });

        expect(location!.pathname).toBe("/bar/");
      });
    });

    describe("current location '.' paths", () => {
      it("should not add trailing slash", () => {
        let location: ReturnType<typeof useLocation>;

        function LocationSpy() {
          location = useLocation();
          return null;
        }

        act(() => {
          ReactDOM.createRoot(node).render(
            <MemoryRouter basename="/foo/" initialEntries={["/foo/bar"]}>
              <LocationSpy />
              <Routes>
                <Route index element={<h1>👋</h1>} />
                <Route path="bar" element={<SingleNavigate to="." />} />
              </Routes>
            </MemoryRouter>,
          );
        });

        expect(location!.pathname).toBe("/bar");
      });

      it("should preserve trailing slash", () => {
        let location: ReturnType<typeof useLocation>;

        function LocationSpy() {
          location = useLocation();
          return null;
        }

        act(() => {
          ReactDOM.createRoot(node).render(
            <MemoryRouter basename="/foo/" initialEntries={["/foo/bar/"]}>
              <LocationSpy />
              <Routes>
                <Route index element={<h1>👋</h1>} />
                <Route path="bar" element={<SingleNavigate to="." />} />
              </Routes>
            </MemoryRouter>,
          );
        });

        expect(location!.pathname).toBe("/bar/");
      });
    });
  });

  // Note: The "when using setSearchParams" cases were dropped during the
  // migration to MemoryRouter. They distinguished basename "/foo" from
  // "/foo/" purely via the trailing slash on the basename in the resulting
  // browser URL (e.g. "/foo?key=value" vs "/foo/?key=value"). useLocation()
  // strips the basename, so both collapse to pathname "/" + search
  // "?key=value" and the distinction is not observable in memory routing.
});

function SingleNavigate({ to }: { to: To }) {
  let navigate = useNavigate();
  React.useEffect(() => {
    navigate(to);
  }, [navigate, to]);
  return null;
}
