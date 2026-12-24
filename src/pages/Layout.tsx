import { type ReactElement, Suspense } from "react";
import Navbar from "./Navbar.tsx";
import Footer from "./Footer.tsx";
import ErrorBoundary from "../components/ErrorBoundary.tsx";
import NextPageCard from "../components/NextPageCard.tsx";
import BackToTop from "../components/BackToTop.tsx";
import { motion } from "framer-motion";
import { useHydrated } from "../hooks/useHydrated.ts";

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

/** Page transition: each page fades in when it opens. The first one is already on screen (pre-rendered), so it doesn't. */
function PageFade({ children, fullWidth }: LayoutProps): ReactElement {
  const hydrated: boolean = useHydrated();
  return (
    <motion.div
      initial={hydrated ? { opacity: 0, y: 10 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="grow flex flex-col min-h-0"
    >
      {children}
      {!fullWidth && <NextPageCard />}
    </motion.div>
  );
}

function Layout({ children, fullWidth }: LayoutProps): ReactElement {
  return (
    <div className="relative isolate min-h-dvh flex flex-col">
      <Navbar />
      <main className={`grow flex flex-col min-h-0 w-full ${fullWidth ? "" : "max-w-page mx-auto px-5 sm:px-9 pt-28 md:pt-32 pb-20 md:pb-28"}`}>
        <ErrorBoundary>
          <Suspense fallback={<PageLoader />}>
            <PageFade fullWidth={fullWidth}>{children}</PageFade>
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
      <BackToTop />
    </div>
  );
}

export default Layout;
