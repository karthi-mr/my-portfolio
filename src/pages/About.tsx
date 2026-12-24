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
            I started my career at <span className="font-medium text-fg">Zoho Corporation</span> as a QA engineer, testing the
            ManageEngine M365 Manager Plus product end to end, both its APIs and its UI, and writing automated tests that
            reduced manual testing effort. That is where I learned to care about quality and to work closely with developers on
            root causes.
          </p>
          <p className="mb-6">
            At <span className="font-medium text-fg">AquilaTest</span>, a startup, I began as a Data Analyst and moved into
            software development and automation: I designed end-to-end automation solutions in Java and Python, re-architected
            the automation framework for scalability and maintainability, and turned data insights into working software
            together with cross-functional teams.
          </p>
          <div className="mb-6">
            <span className="font-medium text-fg">
              Outside work, I build and deploy full-stack projects with Spring Boot, React and PostgreSQL, including:
            </span>
            <ul className="mt-4 grid gap-2.5">
              {[
                "Authentication systems using JWT and role-based access control",
                "Real-time applications using WebSockets",
                "Payment integrations using Razorpay",
                "Microservices architecture with API Gateway and service communication",
                "Dockerized applications for consistent deployment",
              ].map((item: string) => (
                <li
                  key={item}
                  className="flex gap-3 items-start"
                >
                  <SiTicktick aria-hidden="true" className="mt-1.5 shrink-0 text-accent" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <p className="mb-4">
            My strengths are connecting data with engineering: analysing data and turning it into working software, writing
            well-tested code, designing APIs, and automating processes with Python and Java.
          </p>
          <p>
            Since June 2026, I have been working as a Senior Data Scientist, focusing on AI/ML. I keep growing through hands-on projects and certifications like DeepLearning.AI&apos;s Agent Skills with Anthropic.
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
