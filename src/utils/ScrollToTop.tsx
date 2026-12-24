import { type ReactElement, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

const isProjects = (path: string): boolean => /^\/projects(\/|$)/.test(path);

/** Scrolls up when another page opens. Opening or closing a project keeps the list where it is (it opens on top of it). */
function ScrollToTop(): ReactElement | null {
  const { pathname } = useLocation();
  const previousPath = useRef<string>(pathname);

  useEffect(() => {
    const stayedInProjects: boolean = isProjects(previousPath.current) && isProjects(pathname);
    previousPath.current = pathname;
    if (stayedInProjects) return;
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant'
    });
  }, [pathname]);

  return null;
}

export default ScrollToTop;
