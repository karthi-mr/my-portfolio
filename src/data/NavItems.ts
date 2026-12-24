export type NavItem = {
  to: string;
  label: string;
  /** the page's color: title area, page background, menu, and the "Next" card that leads to it (bright: it carries dark text) */
  color: string;
  /** one-line teaser used by the "Next" card at the bottom of the previous page */
  teaser: string;
};

// order = menu order = "Next page" order
export const navItems: NavItem[] = [
  { to: "/home", label: "Home", color: "var(--color-lilac)", teaser: "Back to the start" },
  { to: "/about", label: "About Me", color: "var(--color-pink)", teaser: "Who I am, why hire me and my education" },
  { to: "/projects", label: "Projects", color: "var(--color-sun)", teaser: "Backend and full-stack projects" },
  { to: "/experience", label: "Experience", color: "var(--color-mint)", teaser: "Where I have worked and what I did" },
  { to: "/skills", label: "Skills", color: "var(--color-lilac)", teaser: "Languages, frameworks and tools I use" },
  { to: "/certificates", label: "Certificates", color: "var(--color-sky)", teaser: "Certificates from DeepLearning.AI, LinkedIn, CodeChef and more" },
  { to: "/notes", label: "Notes", color: "var(--color-mint)", teaser: "Short write-ups on data science, AI/ML and building software" },
  { to: "/resume", label: "Résumé", color: "var(--color-sun)", teaser: "One page to print or save as PDF" },
  { to: "/contact", label: "Contact", color: "var(--color-pink)", teaser: "Email, LinkedIn, WhatsApp or a quick message" },
];

/** the menu item a page belongs to, e.g. /projects/trackly -> Projects */
export function findNavItem(pathname: string): NavItem | undefined {
  return navItems.find(({ to }) => pathname === to || pathname.startsWith(`${to}/`));
}
