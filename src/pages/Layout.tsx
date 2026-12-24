import { type CSSProperties, type ReactElement, Suspense } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "./Navbar.tsx";
import Footer from "./Footer.tsx";
import ErrorBoundary from "../components/ErrorBoundary.tsx";
import NextPageCard from "../components/NextPageCard.tsx";
import BackToTop from "../components/BackToTop.tsx";
import { findNavItem } from "../data/NavItems.ts";

type LayoutProps = {
  children: ReactElement;
  /** the page uses the whole screen width and has no "Next page" card (Home) */
  fullWidth?: boolean;
}

/** shown for a moment while a page's code is downloading */
function PageLoader(): ReactElement {
  return (
    // full screen height, so the footer stays below the fold while the page loads (no layout jump)
    <div className="grow grid place-items-center min-h-dvh" role="status" aria-label="Loading page">
      <span className="size-10 rounded-full border-[3px] border-line border-t-accent animate-spin" />
    </div>
  );
}

function Layout({ children, fullWidth }: LayoutProps): ReactElement {
  const { pathname } = useLocation();
  const style = { "--page": findNavItem(pathname)?.color ?? "var(--color-coral)" } as CSSProperties;

  return (
    <div style={style} className="page-tint relative isolate min-h-dvh flex flex-col overflow-x-clip">
      <Navbar />
      <main className={`grow flex flex-col min-h-0 w-full ${fullWidth ? "" : "max-w-page mx-auto px-5 sm:px-9 pt-28 md:pt-32 pb-20 md:pb-28"}`}>
        <ErrorBoundary>
          <Suspense fallback={<PageLoader />}>
            {children}
            {!fullWidth && <NextPageCard />}
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
      <BackToTop />
    </div>
  );
}

export default Layout;
