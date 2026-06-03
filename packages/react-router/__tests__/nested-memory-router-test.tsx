import * as React from "react";
import * as TestRenderer from "react-test-renderer";
import { useLocation, useNavigate } from "../lib/hooks";
import {
  createMemoryRouter,
  MemoryRouter,
  Outlet,
  Route,
  RouterProvider,
  Routes,
} from "../lib/components";
import { Link, NavLink } from "../lib/dom/lib";

/**
 * Validation spike (SPEC-nested-memory-router.md §8 / §11).
 *
 * Proves the central claim of the fork: two memory routers can be nested and
 * are fully isolated. Each test triggers a *real* inner navigation and asserts
 * that the inner location changes while the outer location is unchanged.
 */
describe("nested memory routers", () => {
  let consoleError: jest.SpyInstance;
  beforeEach(() => {
    consoleError = jest.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    consoleError.mockRestore();
  });

  describe("declarative (MemoryRouter)", () => {
    it("isolates inner navigation from the outer router", async () => {
      let outerLocation: ReturnType<typeof useLocation> | undefined;
      let innerLocation: ReturnType<typeof useLocation> | undefined;

      function CaptureOuter() {
        outerLocation = useLocation();
        return <Outlet />;
      }

      function Inner() {
        innerLocation = useLocation();
        let navigate = useNavigate();
        return (
          <button onClick={() => navigate("/inner-b")}>go inner-b</button>
        );
      }

      let renderer: TestRenderer.ReactTestRenderer;
      TestRenderer.act(() => {
        renderer = TestRenderer.create(
          <MemoryRouter initialEntries={["/outer"]}>
            <Routes>
              <Route element={<CaptureOuter />}>
                <Route
                  path="outer"
                  element={
                    <MemoryRouter initialEntries={["/inner-a"]}>
                      <Routes>
                        <Route path="inner-a" element={<Inner />} />
                        <Route path="inner-b" element={<h1>inner-b</h1>} />
                      </Routes>
                    </MemoryRouter>
                  }
                />
              </Route>
            </Routes>
          </MemoryRouter>,
        );
      });

      expect(outerLocation!.pathname).toBe("/outer");
      expect(innerLocation!.pathname).toBe("/inner-a");

      // Capture browser state to prove memory routing never touches it (§12.1).
      let historyLengthBefore = window.history.length;
      let urlBefore = window.location.href;

      // Trigger a real inner navigation.
      let button = renderer.root.findByType("button");
      await TestRenderer.act(() => button.props.onClick());

      // Inner updated...
      expect(renderer.toJSON()).toEqual({ type: "h1", props: {}, children: ["inner-b"] });
      // ...outer router untouched...
      expect(outerLocation!.pathname).toBe("/outer");
      // ...and the browser URL / window.history are untouched.
      expect(window.history.length).toBe(historyLengthBefore);
      expect(window.location.href).toBe(urlBefore);
    });

    it("resolves relative Link/NavLink within the nearest (inner) router", async () => {
      let outerLocation: ReturnType<typeof useLocation> | undefined;
      let innerLocation: ReturnType<typeof useLocation> | undefined;

      function CaptureOuter() {
        outerLocation = useLocation();
        return <Outlet />;
      }
      // Inner layout route — stays mounted across inner navigation so we can
      // observe the inner location after the relative Link click.
      function CaptureInner() {
        innerLocation = useLocation();
        return <Outlet />;
      }
      function InnerA() {
        return (
          <>
            {/* relative href/navigation must resolve against the inner
                /section/a, not the outer router's path space */}
            <Link to="../b">link b</Link>
            <NavLink to="../b">nav b</NavLink>
          </>
        );
      }

      let renderer: TestRenderer.ReactTestRenderer;
      TestRenderer.act(() => {
        renderer = TestRenderer.create(
          <MemoryRouter initialEntries={["/outer/page"]}>
            <Routes>
              <Route path="outer" element={<CaptureOuter />}>
                <Route
                  path="page"
                  element={
                    <MemoryRouter initialEntries={["/section/a"]}>
                      <Routes>
                        <Route element={<CaptureInner />}>
                          <Route path="section">
                            <Route path="a" element={<InnerA />} />
                            <Route path="b" element={<h1>section-b</h1>} />
                          </Route>
                        </Route>
                      </Routes>
                    </MemoryRouter>
                  }
                />
              </Route>
            </Routes>
          </MemoryRouter>,
        );
      });

      expect(innerLocation!.pathname).toBe("/section/a");

      // Relative Link/NavLink "../b" resolve to the inner router's /section/b,
      // not the outer router's path space.
      let links = renderer!.root.findAllByType("a");
      expect(links.map((l: any) => l.props.href)).toEqual([
        "/section/b",
        "/section/b",
      ]);

      // Clicking the relative Link navigates within the inner router (its
      // onClick calls navigate("../b")) and moves only the inner location.
      await TestRenderer.act(() => {
        links[0].props.onClick(
          new MouseEvent("click", {
            view: window,
            bubbles: true,
            cancelable: true,
          }),
        );
      });

      expect(innerLocation!.pathname).toBe("/section/b");
      // Outer never moved.
      expect(outerLocation!.pathname).toBe("/outer/page");
    });

    it("breadcrumb scenario: inner useNavigate never mutates the outer location", async () => {
      // Outer = navbar router; inner = embedded page's breadcrumb router.
      let navbarLocation: ReturnType<typeof useLocation> | undefined;

      function Navbar() {
        navbarLocation = useLocation();
        return <Outlet />;
      }

      function Breadcrumbs() {
        let navigate = useNavigate();
        return (
          <button onClick={() => navigate("/crumb/details")}>drill in</button>
        );
      }

      let renderer: TestRenderer.ReactTestRenderer;
      TestRenderer.act(() => {
        renderer = TestRenderer.create(
          <MemoryRouter initialEntries={["/dashboard"]}>
            <Routes>
              <Route element={<Navbar />}>
                <Route
                  path="dashboard"
                  element={
                    <MemoryRouter initialEntries={["/crumb"]}>
                      <Routes>
                        <Route path="crumb" element={<Breadcrumbs />} />
                        <Route
                          path="crumb/details"
                          element={<h1>details</h1>}
                        />
                      </Routes>
                    </MemoryRouter>
                  }
                />
              </Route>
            </Routes>
          </MemoryRouter>,
        );
      });

      expect(navbarLocation!.pathname).toBe("/dashboard");

      let button = renderer!.root.findByType("button");
      await TestRenderer.act(() => button.props.onClick());

      // Inner drilled in...
      expect(renderer!.toJSON()).toEqual({ type: "h1", props: {}, children: ["details"] });
      // ...navbar (outer) stayed put.
      expect(navbarLocation!.pathname).toBe("/dashboard");
    });
  });

  describe("data mode (createMemoryRouter + RouterProvider)", () => {
    it("isolates two independent createMemoryRouter instances", async () => {
      let outerLocation: ReturnType<typeof useLocation> | undefined;
      let innerLocation: ReturnType<typeof useLocation> | undefined;

      function CaptureOuter() {
        outerLocation = useLocation();
        return <Outlet />;
      }
      function Inner() {
        innerLocation = useLocation();
        let navigate = useNavigate();
        return <button onClick={() => navigate("/inner-b")}>go</button>;
      }

      let innerRouter = createMemoryRouter(
        [
          { path: "/inner-a", element: <Inner /> },
          { path: "/inner-b", element: <h1>inner-b</h1> },
        ],
        { initialEntries: ["/inner-a"] },
      );

      let outerRouter = createMemoryRouter(
        [
          {
            element: <CaptureOuter />,
            children: [
              {
                path: "/outer",
                element: <RouterProvider router={innerRouter} />,
              },
            ],
          },
        ],
        { initialEntries: ["/outer"] },
      );

      TestRenderer.act(() => {
        TestRenderer.create(<RouterProvider router={outerRouter} />);
      });

      expect(outerLocation!.pathname).toBe("/outer");
      expect(innerLocation!.pathname).toBe("/inner-a");

      // Navigate the inner router directly via its imperative API.
      await TestRenderer.act(async () => {
        await innerRouter.navigate("/inner-b");
      });

      expect(innerRouter.state.location.pathname).toBe("/inner-b");
      // Outer router state untouched.
      expect(outerRouter.state.location.pathname).toBe("/outer");
      expect(outerLocation!.pathname).toBe("/outer");
    });
  });
});
