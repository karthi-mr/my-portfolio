import type { ReactElement } from "react";
import { motion } from "framer-motion";
import Education from "../components/Education.tsx";
import { colorCard } from "../utils/palette.ts";
import SectionHeader from "../components/SectionHeader.tsx";
import { educationData } from "../data/EducationData.ts";
import { SiTicktick } from "react-icons/si";

const reveal = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.5 },
};

function About(): ReactElement {
  return (
    <section className="grow flex flex-col gap-20 md:gap-28">
      {/* profile summary */}
      <div className="flex flex-col gap-10">
        <SectionHeader title="About Me" />

        <motion.div {...reveal} className="max-w-[46rem] text-lg leading-relaxed text-muted [&>p:first-child]:text-xl md:[&>p:first-child]:text-2xl [&>p:first-child]:leading-snug [&>p:first-child]:text-fg">
          <p className="mb-4">
            I am a Senior Data Scientist working on AI/ML, with 4+ years of experience across software quality, data and
            engineering. That mix helps me take AI/ML work from data and experiments to reliable, production-ready software.
          </p>
          <p className="mb-4">
            I started as a QA engineer at <span className="font-medium text-fg">Zoho Corporation</span>, then
            joined <span className="font-medium text-fg">AquilaTest</span>, a startup, as a Data Analyst and moved into
            automation with Java and Python. Since June 2026, I have been working as a Senior Data Scientist.
          </p>
          <p>
            Outside work, I build full-stack projects with Spring Boot, React and PostgreSQL, from secure logins and
            real-time chat to payments and microservices.
          </p>
        </motion.div>
      </div>

      {/* why hire me */}
      <div className="flex flex-col gap-10">
        <SectionHeader title="Why Hire Me?" level={2} />

        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            "AI/ML work as a Senior Data Scientist",
            "Data background: from Data Analyst to Data Scientist",
            "Quality mindset from QA and test automation at Zoho",
            "Python and Java engineering, from data to production",
          ].map((item: string, index: number) => (
            <motion.li
              key={item}
              {...reveal}
              transition={{ duration: 0.5, delay: 0.08 * index }}
              className={`rounded-[1.375rem] p-6 md:p-7 flex min-h-44 flex-col justify-between gap-8 ${colorCard(index)}`}
            >
              <SiTicktick aria-hidden="true" size={26} />
              <span className="font-display text-xl font-semibold leading-tight tracking-[-0.02em]">{item}</span>
            </motion.li>
          ))}
        </ul>
      </div>

      {/* education */}
      <div className="flex flex-col gap-10">
        <SectionHeader title="Education" level={2} />

        {/* content */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* college */}
          <motion.div
            {...reveal}
            className={`lg:col-span-2 rounded-[1.375rem] p-6 md:p-9 ${colorCard(3)}`}
          >
            <div className="h-full">
              <Education
                {...educationData.college}
              />
            </div>
          </motion.div>
          {/* 12th */}
          <motion.div {...reveal} className={`rounded-[1.375rem] p-6 md:p-9 ${colorCard(4)}`}>
            <div className="h-full">
              <Education
                {...educationData.grade12}
              />
            </div>
          </motion.div>
          {/* 10th */}
          <motion.div {...reveal} className={`rounded-[1.375rem] p-6 md:p-9 ${colorCard(5)}`}>
            <div className="h-full">
              <Education
                {...educationData.grade10}
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default About;
