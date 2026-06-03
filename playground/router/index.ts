/**
 * @module index
 * @mergeModuleWith react-router
 */

"use client";

// Expose old @remix-run/router API
export type { InitialEntry, Location, Path, To } from "./lib/router/history";
export type {
  HydrationState,
  StaticHandler,
  GetScrollPositionFunction,
  GetScrollRestorationKeyFunction,
  StaticHandlerContext,
  Fetcher,
  Navigation,
  NavigationStates,
  RelativeRoutingType,
  Blocker,
  BlockerFunction,
  Router as DataRouter,
  RouterState,
  RouterInit,
  RouterSubscriber,
  RouterNavigateOptions,
  RouterFetchOptions,
  RevalidationState,
} from "./lib/router/router";
export type {
  ActionFunction,
  ActionFunctionArgs,
  BaseRouteObject,
  DataRouteMatch,
  DataRouteObject,
  DataStrategyFunction,
  DataStrategyFunctionArgs,
  DataStrategyMatch,
  DataStrategyResult,
  DataWithResponseInit as UNSAFE_DataWithResponseInit,
  ErrorResponse,
  FormEncType,
  FormMethod,
  HTMLFormMethod,
  IndexRouteObject,
  LazyRouteFunction,
  LoaderFunction,
  LoaderFunctionArgs,
  MiddlewareFunction,
  NonIndexRouteObject,
  ParamParseKey,
  Params,
  PatchRoutesOnNavigationFunction,
  PatchRoutesOnNavigationFunctionArgs,
  PathMatch,
  PathParam,
  PathPattern,
  RedirectFunction,
  RouteMatch,
  RouteObject,
  RouterContext,
  ShouldRevalidateFunction,
  ShouldRevalidateFunctionArgs,
  UIMatch,
} from "./lib/router/utils";
export { createContext, RouterContextProvider } from "./lib/router/utils";

export {
  Action as NavigationType,
  createPath,
  parsePath,
} from "./lib/router/history";
export type {
  ServerInstrumentation,
  ClientInstrumentation,
  InstrumentRequestHandlerFunction,
  InstrumentRouterFunction,
  InstrumentRouteFunction,
  InstrumentationHandlerResult,
} from "./lib/router/instrumentation";
export {
  IDLE_NAVIGATION,
  IDLE_FETCHER,
  IDLE_BLOCKER,
} from "./lib/router/router";
export {
  data,
  generatePath,
  isRouteErrorResponse,
  matchPath,
  matchRoutes,
  redirect,
  redirectDocument,
  replace,
  resolvePath,
} from "./lib/router/utils";

// Expose react-router public API
export type { NavigateOptions, Navigator } from "./lib/context";
export { AwaitContextProvider as UNSAFE_AwaitContextProvider } from "./lib/context";
export type {
  AwaitProps,
  IndexRouteProps,
  ClientOnErrorFunction,
  LayoutRouteProps,
  MemoryRouterOpts,
  MemoryRouterProps,
  NavigateProps,
  OutletProps,
  PathRouteProps,
  RouteProps,
  RouterProps,
  RouterProviderProps,
  RoutesProps,
} from "./lib/components";
export {
  Await,
  MemoryRouter,
  Navigate,
  Outlet,
  Route,
  Router,
  RouterProvider,
  Routes,
  createMemoryRouter,
  createRoutesFromChildren,
  createRoutesFromElements,
  renderMatches,
} from "./lib/components";
export type {
  NavigateFunction,
  unstable_RouterState,
  unstable_RouterStateActiveVariant,
  unstable_RouterStatePendingVariant,
} from "./lib/hooks";
export {
  useBlocker,
  useActionData,
  useAsyncError,
  useAsyncValue,
  useHref,
  useInRouterContext,
  useLoaderData,
  useLocation,
  useMatch,
  useMatches,
  useNavigate,
  useNavigation,
  useNavigationType,
  useOutlet,
  useOutletContext,
  useParams,
  useResolvedPath,
  useRevalidator,
  useRouteError,
  useRouteLoaderData,
  useRoutes,
  useRoute as unstable_useRoute,
  useRouterState as unstable_useRouterState,
} from "./lib/hooks";

// Expose old RR DOM API
export type {
  DOMRouterOpts,
  LinkProps,
  NavLinkProps,
  NavLinkRenderProps,
  FetcherFormProps,
  FormProps,
  SetURLSearchParams,
  SubmitFunction,
  FetcherSubmitFunction,
  FetcherWithComponents,
} from "./lib/dom/lib";
export {
  Link,
  NavLink,
  Form,
  useLinkClickHandler,
  useSearchParams,
  useSubmit,
  useFormAction,
  useFetcher,
  useFetchers,
  usePrompt as unstable_usePrompt,
  useViewTransitionState,
} from "./lib/dom/lib";
export type {
  FetcherSubmitOptions,
  ParamKeyValuePair,
  SubmitOptions,
  URLSearchParamsInit,
  SubmitTarget,
} from "./lib/dom/dom";
export { createSearchParams } from "./lib/dom/dom";

export type {
  PageLinkDescriptor,
  HtmlLinkDescriptor,
  LinkDescriptor,
} from "./lib/router/links";

export type {
  Future,
  MiddlewareEnabled as UNSAFE_MiddlewareEnabled,
} from "./lib/types/future.ts";
export type { unstable_SerializesTo } from "./lib/types/serializes-to.ts";
export type { Register } from "./lib/types/register";
export { href } from "./lib/href";

///////////////////////////////////////////////////////////////////////////////
// DANGER! PLEASE READ ME!
// We provide these exports as an escape hatch in the event that you need any
// routing data that we don't provide an explicit API for. With that said, we
// want to cover your use case if we can, so if you feel the need to use these
// we want to hear from you. Let us know what you're building and we'll do our
// best to make sure we can support you!
//
// We consider these exports an implementation detail and do not guarantee
// against any breaking changes, regardless of the semver release. Use with
// extreme caution and only if you understand the consequences. Godspeed.
///////////////////////////////////////////////////////////////////////////////

/** @internal */
export {
  createMemoryHistory as UNSAFE_createMemoryHistory,
  invariant as UNSAFE_invariant,
} from "./lib/router/history";

/** @internal */
export { createRouter as UNSAFE_createRouter } from "./lib/router/router";

/** @internal */
export { ErrorResponseImpl as UNSAFE_ErrorResponseImpl } from "./lib/router/utils";

/** @internal */
export {
  DataRouterContext as UNSAFE_DataRouterContext,
  DataRouterStateContext as UNSAFE_DataRouterStateContext,
  FetchersContext as UNSAFE_FetchersContext,
  LocationContext as UNSAFE_LocationContext,
  NavigationContext as UNSAFE_NavigationContext,
  RouteContext as UNSAFE_RouteContext,
  ViewTransitionContext as UNSAFE_ViewTransitionContext,
} from "./lib/context";

/** @internal */
export {
  hydrationRouteProperties as UNSAFE_hydrationRouteProperties,
  mapRouteProperties as UNSAFE_mapRouteProperties,
  WithComponentProps as UNSAFE_WithComponentProps,
  withComponentProps as UNSAFE_withComponentProps,
  WithHydrateFallbackProps as UNSAFE_WithHydrateFallbackProps,
  withHydrateFallbackProps as UNSAFE_withHydrateFallbackProps,
  WithErrorBoundaryProps as UNSAFE_WithErrorBoundaryProps,
  withErrorBoundaryProps as UNSAFE_withErrorBoundaryProps,
} from "./lib/components";