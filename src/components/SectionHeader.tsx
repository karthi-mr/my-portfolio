import type { ReactElement } from "react";
import { motion } from "framer-motion";

type SectionHeaderProps = {
  title: string;
  subtitle?: string;
  className?: string;
  /** 1 for the page title (default), 2 for further sections on the same page */
  level?: 1 | 2;
}

/** Page title on a band in the page's color (behind the menu, as wide as the screen), or a plain section title. */
function SectionHeader({ title, subtitle, className = "", level = 1 }: SectionHeaderProps): ReactElement {
  if (level === 1) {
    return (
      <header className={`relative w-full pb-10 md:pb-14 text-ink ${className}`}>
        <span aria-hidden="true" className="absolute -z-10 -top-40 bottom-0 -inset-x-[50vw] bg-(--page)" />
        <h1 className="-ml-[0.04em] font-display text-[min(13vw,9.25rem)] font-bold leading-[0.9] tracking-[-0.035em]">{title}</h1>
        {subtitle && <p className="mt-5 max-w-[38em] text-balance text-lg md:text-[21px] leading-snug">{subtitle}</p>}
      </header>
    );
  }

  return (
    <motion.header
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className={`w-full ${className}`}
    >
      <h2 className="font-display text-4xl md:text-6xl font-bold leading-none tracking-[-0.035em]">{title}</h2>
      {subtitle && <p className="mt-5 max-w-[38em] text-lg text-muted">{subtitle}</p>}
    </motion.header>
  );
}

export default SectionHeader;
