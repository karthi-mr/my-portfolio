import type { ReactElement } from "react";
import { MotionConfig } from "framer-motion";
import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./pages/Layout.tsx";
import ScrollToTop from "./utils/ScrollToTop.tsx";
import RouteMeta from "./utils/RouteMeta.tsx";
import { type LazyPage, lazyWithReload } from "./utils/lazyWithReload.ts";
import { usePageTransition } from "./utils/usePageTransition.ts";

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

const PAGES: Record<string, LazyPage> = {
  home: Home, about: About, contact: Contact, skills: Skills, experience: Experience, projects: Projects,
  certificates: Certificates, notes: Notes, resume: Resume,
};

/** downloads the code of the page at this address */
function preloadPage(pathname: string): Promise<unknown> {
  const [, name, slug] = pathname.split("/");
  return (name === "notes" && slug ? NotePage : PAGES[name] ?? NotFound).preload();
}

/** The whole site. The router around it differs: BrowserRouter in the browser, StaticRouter in the build (entry-server.tsx). */
function App(): ReactElement {
  const location = usePageTransition(preloadPage);

  return (
    // respect the visitor's "reduce motion" setting in every animation
    <MotionConfig reducedMotion="user">
      <ScrollToTop pathname={location.pathname} />
      <RouteMeta />
      <Routes location={location}>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/home" element={<Layout fullWidth><Home /></Layout>} />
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
