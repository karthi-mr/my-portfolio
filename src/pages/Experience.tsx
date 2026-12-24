import type { ReactElement } from "react";
import { motion } from "framer-motion";
import { experienceData } from "../data/ExperienceData.ts";
import ExperienceCard from "../components/ExperienceCard.tsx";
import { colorCard } from "../utils/palette.ts";
import SectionHeader from "../components/SectionHeader.tsx";

/** the same colors as the dots on Home: coral, yellow, (break), lilac */
const CARD_ORDER: number[] = [2, 0, 5, 3];

function Experience(): ReactElement {
  return (
    <section className="grow flex flex-col gap-12 md:gap-16">
      <SectionHeader title="Experience" subtitle="From QA and data analysis to data science" />

      <ol className="flex flex-col gap-5">
        {experienceData.map((experience, index: number) => (
          <motion.li
            key={experience.id}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className={`rounded-[1.375rem] p-6 md:px-10 md:py-9 ${experience.isBreak
              ? "shadow-[inset_0_0_0_1.5px_var(--line)]"
              : colorCard(CARD_ORDER[index % CARD_ORDER.length])}`}
          >
            <ExperienceCard {...experience} />
          </motion.li>
        ))}
      </ol>
    </section>
  );
}

export default Experience;
