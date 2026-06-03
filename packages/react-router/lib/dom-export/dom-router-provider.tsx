import * as React from "react";
import * as ReactDOM from "react-dom";

import type { RouterProviderProps as BaseRouterProviderProps } from "../../index";
import { RouterProvider as BaseRouterProvider } from "../../index";

export type RouterProviderProps = Omit<BaseRouterProviderProps, "flushSync">;

export function RouterProvider(props: RouterProviderProps) {
  return <BaseRouterProvider flushSync={ReactDOM.flushSync} {...props} />;
}
