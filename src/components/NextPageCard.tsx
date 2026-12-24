import type { ReactElement } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, Home } from "lucide-react";
import { type NavItem, navItems } from "../data/NavItems.ts";

/** "Next: <page>" card at the end of every page, so visitors are guided through the whole site. */
function NextPageCard(): ReactElement | null {
  const { pathname } = useLocation();
  const index: number = navItems.findIndex((item: NavItem) => pathname === item.to || pathname.startsWith(`${item.to}/`));
  if (index < 0) return null;

  const isLast: boolean = index === navItems.length - 1;
  const next: NavItem = navItems[(index + 1) % navItems.length];

  return (
    <nav aria-label="Next page" className="mt-20 md:mt-28">
      <Link to={next.to} style={{ backgroundColor: next.color }}
        className="light on-color group card-hover rounded-[1.375rem] flex items-center justify-between gap-4 p-6 md:px-10 md:py-9">
        <span className="flex flex-col gap-1 min-w-0">
          <span className="text-base text-muted">{isLast ? "Back to start" : "Next"}</span>
          <span className="font-display text-3xl md:text-5xl font-bold leading-none tracking-[-0.035em]">{next.label}</span>
          <span className="mt-1.5 text-muted">{next.teaser}</span>
        </span>
        <span className="grid place-items-center size-13 shrink-0 rounded-full bg-fg text-bg transition-transform duration-300 group-hover:translate-x-1.5">
          {isLast ? <Home size={22} /> : <ArrowRight size={22} />}
        </span>
      </Link>
    </nav>
  );
}

export default NextPageCard;
