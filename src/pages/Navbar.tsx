import { type ReactElement, useEffect, useRef, useState } from "react";
import { NavLink } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import ThemeToggle from "../components/ThemeToggle.tsx";
import { type NavItem, navItems } from "../data/NavItems.ts";

function Navbar(): ReactElement {
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
  const openButtonRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  // while the menu is open it behaves like a dialog: the page behind it can't scroll,
  // can't be focused or clicked (inert), Esc closes it, and focus moves into / back out of it
  useEffect(() => {
    if (!isMenuOpen) return;

    document.body.style.overflow = "hidden";
    const background: Element[] = [...document.querySelectorAll("header, main, footer")];
    background.forEach(element => element.setAttribute("inert", ""));
    closeButtonRef.current?.focus();

    function handleKey(event: KeyboardEvent): void {
      if (event.key === "Escape") setIsMenuOpen(false);
    }
    document.addEventListener("keydown", handleKey);

    const openButton: HTMLButtonElement | null = openButtonRef.current;
    return () => {
      document.body.style.overflow = "";
      background.forEach(element => element.removeAttribute("inert"));
      document.removeEventListener("keydown", handleKey);
      openButton?.focus();
    };
  }, [isMenuOpen]);

  function handleOpenMenu(): void {
    setIsMenuOpen(true);
  }

  function handleCloseMenu(): void {
    setIsMenuOpen(false);
  }

  return (
    <>
      <header className="site-menu pointer-events-none fixed inset-x-0 top-3.5 z-50 px-4">
        <nav
          aria-label="Main"
          className="pointer-events-auto mx-auto flex h-14 w-full lg:w-max items-center justify-between gap-3 rounded-full bg-surface pl-6 pr-1.5
          shadow-[0_6px_28px_rgba(6,6,58,0.18)] dark:shadow-[0_6px_28px_#000]"
        >
          <span className="font-display text-xl font-bold tracking-[-0.03em]">Karthi</span>

          {/* Nav links (large screens) */}
          <div className="hidden lg:flex items-center">
            {navItems.map((navItem: NavItem) => (
              <NavLink
                key={navItem.to}
                to={navItem.to}
                className={({ isActive }) => `relative rounded-full px-3 xl:px-3.5 py-2 text-[15px] font-medium whitespace-nowrap transition-colors
                ${isActive ? "text-ink" : "text-fg hover:bg-soft"}`}
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-pill"
                        className="absolute inset-0 rounded-full bg-(--page)"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                    <span className="relative">{navItem.label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <ThemeToggle />

            {/* small screens */}
            <button
              type="button"
              className="icon-btn lg:hidden"
              ref={openButtonRef}
              onClick={handleOpenMenu}
              aria-label="Open menu"
              aria-expanded={isMenuOpen}
              aria-controls="mobile-menu"
            >
              <Menu size={20} />
            </button>
          </div>
        </nav>
      </header>

      {/* menu items for < lg screens */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            className="open-menu fixed inset-0 z-[60] lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {/* backdrop */}
            <div className="absolute inset-0 bg-ink/60" onClick={handleCloseMenu} />

            {/* panel */}
            <motion.div
              initial={{ y: -24, opacity: 0, scale: 0.98 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: -24, opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              id="mobile-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              className="relative m-3 p-3 glass max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain"
            >
              {/* top bar inside menu */}
              <div className="flex items-center justify-between px-2 pb-3 mb-2 border-b border-line">
                <span className="font-display font-semibold text-lg">Menu</span>
                <button
                  ref={closeButtonRef}
                  type="button"
                  className="icon-btn"
                  onClick={handleCloseMenu}
                  aria-label="Close menu"
                >
                  <X size={20} />
                </button>
              </div>

              {/* menu links */}
              <div className="flex flex-col gap-1">
                {navItems.map((navItem: NavItem, index: number) => (
                  <motion.div
                    key={navItem.to}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.04 * index }}
                  >
                    <NavLink
                      to={navItem.to}
                      onClick={handleCloseMenu}
                      className={({ isActive }) => `flex items-center justify-between rounded-2xl px-4 py-3
                      text-lg font-medium transition-colors ${isActive
                        ? "bg-(--page) text-ink"
                        : "text-fg hover:bg-soft"}`}
                    >
                      {navItem.label}
                      <ArrowUpRight size={16} className="opacity-60" />
                    </NavLink>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default Navbar;
