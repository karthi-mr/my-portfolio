import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * false in the pre-rendered HTML and for the browser's first render, true afterwards. Use it for anything that differs
 * per visitor (screen settings, exact URL): the first render in the browser must match the HTML file made by the build.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
