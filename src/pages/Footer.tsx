import type { ReactElement } from "react";
import { Link } from "react-router-dom";
import { CONTACT } from "../data/ContactData.ts";
import { type NavItem, navItems } from "../data/NavItems.ts";

const profiles: { label: string; href: string }[] = [
  { label: "LinkedIn", href: CONTACT.linkedin },
  { label: "GitHub", href: CONTACT.github },
  { label: "WhatsApp", href: CONTACT.whatsapp },
];

const linkClass = "underline-offset-4 hover:underline";

function Footer(): ReactElement {
  return (
    <footer className="mt-auto bg-coral text-ink [--accent-ink:#0a0a2e]">
      <div className="mx-auto max-w-page px-5 sm:px-9 py-20 md:py-24">
        <p className="font-display text-[min(15vw,13.75rem)] font-bold leading-[0.86] tracking-[-0.045em]">Let’s talk</p>

        <div className="mt-10 md:mt-12 flex flex-wrap items-center justify-between gap-x-10 gap-y-6">
          <a
            href={`mailto:${CONTACT.email}`}
            className="font-display text-[min(6.4vw,2.75rem)] font-semibold leading-tight tracking-[-0.03em] underline decoration-2 underline-offset-[0.18em]"
          >
            {CONTACT.email}
          </a>
          <Link to="/contact" className="btn bg-ink text-white">Send me a message</Link>
        </div>

        <div className="mt-14 flex flex-wrap justify-between gap-x-12 gap-y-6">
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {navItems.map((item: NavItem) => (
                <li key={item.to}><Link to={item.to} className={linkClass}>{item.label}</Link></li>
              ))}
            </ul>
          </nav>
          <ul aria-label="Profiles" className="flex flex-wrap gap-x-6 gap-y-2 font-semibold">
            {profiles.map(({ label, href }) => (
              <li key={label}><a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{label}</a></li>
            ))}
          </ul>
        </div>

        <p className="mt-8 text-[15px]">
          &copy; <span suppressHydrationWarning>{new Date().getFullYear()}</span> Karthi
        </p>
      </div>
    </footer>
  );
}

export default Footer;
