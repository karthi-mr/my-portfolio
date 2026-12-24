import { type ReactElement, Suspense } from "react";
import Navbar from "./Navbar.tsx";
import Footer from "./Footer.tsx";
import ErrorBoundary from "../components/ErrorBoundary.tsx";
import NextPageCard from "../components/NextPageCard.tsx";
import BackToTop from "../components/BackToTop.tsx";
import { motion } from "framer-motion";
import { useHydrated } from "../hooks/useHydrated.ts";

type LayoutProps = {
  children: ReactElement
}

/** shown for a moment while a page's code is downloading */
function PageLoader(): ReactElement {
  return (
    // full screen height, so the footer stays below the fold while the page loads (no layout jump)
    <div className="grow grid place-items-center min-h-dvh" role="status" aria-label="Loading page">
      <span className="size-10 rounded-full border-[3px] border-line border-t-indigo-500 animate-spin" />
    </div>
  );
}

function Background(): ReactElement {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-grid" />
      <div className="aurora-blob -top-40 -left-32 h-[32rem] w-[32rem] bg-indigo-600" />
      <div
        className="aurora-blob top-1/3 -right-40 h-[28rem] w-[28rem] bg-cyan-500"
        style={{ animationDelay: "-6s" }}
      />
      <div
        className="aurora-blob -bottom-48 left-1/4 h-[30rem] w-[30rem] bg-violet-600"
        style={{ animationDelay: "-12s" }}
      />
    </div>
  );
}

/** Page transition: each page fades in when it opens. The first one is already on screen (pre-rendered), so it doesn't. */
function PageFade({ children }: LayoutProps): ReactElement {
  const hydrated: boolean = useHydrated();
  return (
    <motion.div
      initial={hydrated ? { opacity: 0, y: 10 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="grow flex flex-col min-h-0"
    >
      {children}
      <NextPageCard />
    </motion.div>
  );
}

function Layout({ children }: LayoutProps): ReactElement {
  return (
    <div className="relative isolate min-h-dvh flex flex-col">
      <Background />
      <Navbar />
      <main className="grow flex flex-col min-h-0 w-full max-w-6xl mx-auto px-5 sm:px-8 pt-28 md:pt-32 pb-20">
        <ErrorBoundary>
          <Suspense fallback={<PageLoader />}>
            <PageFade>{children}</PageFade>
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
      <BackToTop />
    </div>
  );
}

export default Layout;
