import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { applyPageMeta, type PageMeta, staticPages } from "./PageMeta.ts";

/**
 * Updates the page title, description and canonical URL on every route change (unknown URLs get "Page not found").
 * A single project (/projects/…) or note (/notes/…) sets its own: only that page's code knows the data.
 */
function RouteMeta(): null {
  const { pathname } = useLocation();

  useEffect(() => {
    // "/about/" is the same page as "/about"; "/" redirects to /home
    const path: string = pathname.replace(/\/+$/, "") || "/home";
    if (/^\/(projects|notes)\/[^/]+$/.test(path)) return;
    applyPageMeta(staticPages.find((page: PageMeta) => page.path === path) ?? null);
  }, [pathname]);

  return null;
}

export default RouteMeta;
