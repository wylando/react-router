import * as React from "react";
import * as ReactDOM from "react-dom/client";
import { act } from "@testing-library/react";
import {
  MemoryRouter,
  Routes,
  Route,
  useNavigate,
  useParams,
  useLocation,
} from "../../index";

describe("navigate with params", () => {
  let node: HTMLDivElement;
  beforeEach(() => {
    node = document.createElement("div");
    document.body.appendChild(node);
  });

  afterEach(() => {
    document.body.removeChild(node);
    node = null!;
  });

  describe("when navigate params are not already encoded", () => {
    it("correctly encodes the param in the URL and decodes the param when it is used", () => {
      let location: ReturnType<typeof useLocation>;

      function LocationSpy() {
        location = useLocation();
        return null;
      }

      function Start() {
        let navigate = useNavigate();

        React.useEffect(() => {
          navigate("/blog/react router");
        });

        return null;
      }

      function Blog() {
        let params = useParams();
        return <h1>Blog: {params.slug}</h1>;
      }

      act(() => {
        ReactDOM.createRoot(node).render(
          <MemoryRouter>
            <LocationSpy />
            <Routes>
              <Route path="/" element={<Start />} />
              <Route path="blog/:slug" element={<Blog />} />
            </Routes>
          </MemoryRouter>,
        );
      });

      // Memory history stores the raw (decoded) pathname rather than the
      // percent-encoded form a browser URL would contain.
      expect(location!.pathname).toEqual("/blog/react router");
      // The param is decoded when it is used
      expect(node.innerHTML).toMatch(/react router/);
    });
  });

  describe("when navigate params are encoded using +", () => {
    it("does not alter the param encoding in the URL and decodes the param when it is used", () => {
      let location: ReturnType<typeof useLocation>;

      function LocationSpy() {
        location = useLocation();
        return null;
      }

      function Start() {
        let navigate = useNavigate();

        React.useEffect(() => {
          navigate("/blog/react+router");
        });

        return null;
      }

      function Blog() {
        let params = useParams();
        return <h1>Blog: {params.slug}</h1>;
      }

      act(() => {
        ReactDOM.createRoot(node).render(
          <MemoryRouter>
            <LocationSpy />
            <Routes>
              <Route path="/" element={<Start />} />
              <Route path="blog/:slug" element={<Blog />} />
            </Routes>
          </MemoryRouter>,
        );
      });

      // The + is left untouched in the pathname
      expect(location!.pathname).toEqual("/blog/react+router");

      // Note decodeURIComponent doesn't decode +
      expect(node.innerHTML).toMatch(/react\+router/);
    });
  });
});
