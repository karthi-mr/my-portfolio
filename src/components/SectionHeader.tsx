import type { ReactElement } from "react";
import { motion } from "framer-motion";

type SectionHeaderProps = {
  title: string;
  subtitle?: string;
  className?: string;
  /** 1 for the page title (default), 2 for further sections on the same page */
  level?: 1 | 2;
}

const HEADING_CLASS: Record<1 | 2, string> = {
  1: "text-[min(13vw,9.25rem)] leading-[0.9] tracking-[-0.035em]",
  2: "text-4xl md:text-6xl leading-none tracking-[-0.035em]",
};

function SectionHeader({ title, subtitle, className = "", level = 1 }: SectionHeaderProps): ReactElement {
  const Heading = level === 1 ? "h1" : "h2";
  return (
    <motion.header
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className={`w-full ${className}`}
    >
      <Heading className={`font-display font-bold -ml-[0.04em] ${HEADING_CLASS[level]}`}>{title}</Heading>
      {subtitle && <p className="mt-5 max-w-[38em] text-balance text-lg md:text-[21px] leading-snug text-muted">{subtitle}</p>}
    </motion.header>
  );
}

export default SectionHeader;
