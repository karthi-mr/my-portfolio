import type { ReactElement } from "react";
import { MotionConfig } from "framer-motion";
import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./pages/Layout.tsx";
import CursorHighlight from "./pages/CursorHighlight.tsx";
import ScrollToTop from "./utils/ScrollToTop.tsx";
import RouteMeta from "./utils/RouteMeta.tsx";
import { lazyWithReload } from "./utils/lazyWithReload.ts";

// each page is loaded only when it is first opened (smaller initial download);
// if its code fails to download (e.g. right after a deploy) the page reloads once
const Home = lazyWithReload(() => import("./pages/Home.tsx"));
const About = lazyWithReload(() => import("./pages/About.tsx"));
const Contact = lazyWithReload(() => import("./pages/Contact.tsx"));
const Skills = lazyWithReload(() => import("./pages/Skills.tsx"));
const Experience = lazyWithReload(() => import("./pages/Experience.tsx"));
const Projects = lazyWithReload(() => import("./pages/Projects.tsx"));
const Certificates = lazyWithReload(() => import("./pages/Certificates.tsx"));
const Notes = lazyWithReload(() => import("./pages/Notes.tsx"));
const NotePage = lazyWithReload(() => import("./pages/NotePage.tsx"));
const Resume = lazyWithReload(() => import("./pages/Resume.tsx"));
const NotFound = lazyWithReload(() => import("./pages/NotFound.tsx"));

/** The whole site. The router around it differs: BrowserRouter in the browser, StaticRouter in the build (entry-server.tsx). */
function App(): ReactElement {
  return (
    // respect the visitor's "reduce motion" setting in every animation
    <MotionConfig reducedMotion="user">
      <CursorHighlight />
      <ScrollToTop />
      <RouteMeta />
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/home" element={<Layout><Home /></Layout>} />
        {/* one route for the list and a single project, so the list stays in place behind the open project */}
        <Route path="/projects/:slug?" element={<Layout><Projects /></Layout>} />
        <Route path="/experience" element={<Layout><Experience /></Layout>} />
        <Route path="/skills" element={<Layout><Skills /></Layout>} />
        <Route path="/contact" element={<Layout><Contact /></Layout>} />
        <Route path="/about" element={<Layout><About /></Layout>} />
        <Route path="/certificates" element={<Layout><Certificates /></Layout>} />
        <Route path="/notes" element={<Layout><Notes /></Layout>} />
        <Route path="/notes/:slug" element={<Layout><NotePage /></Layout>} />
        <Route path="/resume" element={<Layout><Resume /></Layout>} />
        <Route path="*" element={<Layout><NotFound /></Layout>} />
      </Routes>
    </MotionConfig>
  );
}

export default App;
