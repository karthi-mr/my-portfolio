import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { type Location, useLocation } from "react-router-dom";

/** a page whose code takes longer than this opens anyway, showing the loader */
const MAX_WAIT_MS = 1200;

/** addresses with the same key are one page: a project opens on top of the project list, and "/" is Home */
function pageKey({ pathname }: Location): string {
  const path: string = pathname.replace(/\/+$/, "") || "/home";
  return path.startsWith("/projects/") ? "/projects" : path;
}

/**
 * The location to show. When another page is opened, it first loads that page's code and then switches with an
 * animation: the new page slides up over the old one (.page-slide in index.css). Visitors who turned motion off, and
 * browsers without view transitions, get the new page directly.
 */
export function usePageTransition(preload: (pathname: string) => Promise<unknown>): Location {
  const location: Location = useLocation();
  const [shown, setShown] = useState<Location>(location);
  const isSamePage: boolean = pageKey(location) === pageKey(shown);

  // nothing to animate (e.g. a project was opened): follow right away
  if (isSamePage && location !== shown) setShown(location);

  useEffect(() => {
    if (isSamePage) return;
    let cancelled = false;

    const wait = new Promise(resolve => setTimeout(resolve, MAX_WAIT_MS));
    // if the code can't be loaded, the page itself shows the error message
    Promise.race([preload(location.pathname).catch(() => {}), wait]).then(() => {
      if (cancelled) return;
      const root: HTMLElement = document.documentElement;
      if (!("startViewTransition" in document) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setShown(location);
        return;
      }
      root.classList.add("page-slide");
      const transition = document.startViewTransition(() => flushSync(() => setShown(location)));
      current = transition;
      transition.ready.catch(() => {}); // skipped, e.g. by another click: the page still changes
      transition.finished.finally(() => {
        if (current === transition) root.classList.remove("page-slide");
      });
    });

    return () => { cancelled = true; };
  }, [isSamePage, location, preload]);

  return isSamePage ? location : shown;
}

/** the latest animation: an earlier one that it replaced must not remove the class */
let current: ViewTransition | null = null;
