import { type CSSProperties, type ReactElement, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import profileImg from "../assets/profile.webp";
import CareerStage from "../components/CareerStage.tsx";
import { certificatesData } from "../data/CertificatesData.ts";
import { type ProjectDataInput, projectsData } from "../data/ProjectsData.ts";
import { type SkillCardType, skills } from "../data/SkillsData.ts";
import { projectPath } from "../utils/ProjectUtils.ts";

// the big project cards, in order: start of the project's title, card color, text color, screenshot
const SHOWCASE: { title: string; background: string; color: string; image: string }[] = [
  { title: "SkillForge", background: "#ff7450", color: "#0a0a2e", image: "/projects/skillforge-topics.webp" },
  { title: "Trackly", background: "#ffd34d", color: "#0a0a2e", image: "/projects/trackly-board.webp" },
  { title: "Pathway", background: "#7df0cb", color: "#0a0a2e", image: "/projects/pathway-dashboard.webp" },
];
const showcase = SHOWCASE.flatMap(card => {
  const project: ProjectDataInput | undefined = projectsData.find(({ projectTitle }) => projectTitle.startsWith(card.title));
  return project ? [{ ...card, project }] : [];
});

const skillAreas: string[] = [...new Set(skills.map((skill: SkillCardType) => skill.category))];

/** colors of the skill words on the blue background, one per area */
const AREA_COLORS: string[] = ["text-sun", "text-white", "text-mint", "text-pink", "text-sky", "text-lilac"];

const firstSentence = (text: string): string => text.match(/^.*?[.!?](?=\s|$)/s)?.[0] ?? text;

const pageClass = "mx-auto w-full max-w-page px-5 sm:px-9";
const titleClass = "font-display text-[3.375rem] min-[901px]:text-[min(9vw,7rem)] font-bold leading-[0.95] tracking-[-0.04em]";
const reveal = {
  initial: { opacity: 0, y: 46 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "0px 0px -8% 0px" },
  transition: { duration: 0.8, ease: [0.2, 0.8, 0.2, 1] as const },
};

function Home(): ReactElement {
  // the highlighted skill area, if any
  const [area, setArea] = useState<string | null>(null);

  return (
    <>
      <CareerStage />

      {/* who I am */}
      <section className="light on-color bg-sun">
        <div className={`${pageClass} grid items-center gap-9 py-20 min-[901px]:grid-cols-[5fr_7fr] min-[901px]:gap-18 min-[901px]:py-28`}>
        <motion.img
          {...reveal}
          src={profileImg}
          width={614}
          height={566}
          alt="Karthi"
          className="aspect-[1/1.02] w-full rounded-[2rem] object-cover object-[50%_20%]"
        />
        <motion.div {...reveal}>
          <h2 className="font-display text-[2rem] min-[901px]:text-[min(3.5vw,2.875rem)] font-semibold leading-[1.14] tracking-[-0.03em]">
            I test like a QA engineer, build like a developer and think in data.
          </h2>
          <p className="mt-6 mb-7 max-w-[36em] text-lg sm:text-xl leading-relaxed text-muted">
            I started at Zoho Corporation in software testing, moved through data analysis and automation at AquilaTest,
            and now work on AI/ML in Python.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/about" className="btn btn-primary">More about me</Link>
            <Link to="/resume" className="btn btn-secondary">View résumé</Link>
          </div>
        </motion.div>
        </div>
      </section>

      {/* projects: each card slides over the one before */}
      <section aria-labelledby="built" className={`${pageClass} py-20 min-[901px]:py-28`}>
        <motion.h2 {...reveal} id="built" className={`${titleClass} mb-7 min-[901px]:mb-11`}>Things I’ve built</motion.h2>
        {showcase.map(({ project, background, color, image }, index) => (
          <Link
            key={project.projectTitle}
            to={projectPath(project.projectTitle)}
            style={{ "--card": background, "--ink": color, top: `calc(5.25rem + ${index * 14}px)` } as CSSProperties}
            className="group sticky mb-7 grid h-[min(78svh,600px)] grid-rows-[auto_1fr] overflow-hidden rounded-[2rem] bg-(--card) text-(--ink)
            min-[901px]:h-[min(72vh,620px)] min-[901px]:min-h-[460px] min-[901px]:grid-cols-[5fr_7fr] min-[901px]:grid-rows-1"
          >
            <div className="flex flex-col px-6 pt-7 min-[901px]:py-10 min-[901px]:pr-5 min-[901px]:pl-12">
              <h3 className="font-display text-[2.625rem] min-[901px]:text-[min(5vw,4.25rem)] font-bold leading-[0.95] tracking-[-0.04em]">
                {project.projectTitle.split(" – ")[0]}
              </h3>
              <p className="mt-3 min-[901px]:mt-4.5 max-w-[25em] text-[17px] min-[901px]:text-[19px] leading-snug line-clamp-4 min-[901px]:line-clamp-6">
                {firstSentence(project.projectDescription)}
              </p>
              <span className="mt-4 min-[901px]:mt-auto flex items-center gap-3.5 text-lg font-semibold">
                <span className="grid size-11 min-[901px]:size-13 place-items-center rounded-full bg-(--ink) text-(--card) transition-transform duration-300 group-hover:translate-x-2.5">
                  <ArrowRight aria-hidden="true" size={22} />
                </span>
                Open project
              </span>
            </div>
            <div className="relative">
              <img
                src={image}
                alt=""
                loading="lazy"
                decoding="async"
                className="absolute left-6 top-6 min-[901px]:left-7 min-[901px]:top-14 h-[calc(100%-1.25rem)] w-auto min-w-full max-w-none rounded-tl-[1.125rem]
                object-cover object-left-top transition-transform duration-500 group-hover:-translate-x-3.5 group-hover:-translate-y-3"
              />
            </div>
          </Link>
        ))}
        <p className="mt-11"><Link to="/projects" className="btn btn-primary">See all {projectsData.length} projects</Link></p>
      </section>

      {/* skills */}
      <section aria-labelledby="skills" className="bg-(--hero) text-white py-19 min-[901px]:py-28">
        <div className={pageClass}>
          <motion.h2 {...reveal} id="skills" className={`${titleClass} mb-7 min-[901px]:mb-11`}>What I work with</motion.h2>
          <div role="group" aria-label="Highlight skills by area" className="mb-8 flex flex-wrap gap-2">
            {skillAreas.map((name: string) => (
              <button
                key={name}
                type="button"
                aria-pressed={area === name}
                onClick={() => setArea(current => current === name ? null : name)}
                className={`btn h-11.5! px-5! ${area === name ? "bg-white text-ink" : "shadow-[inset_0_0_0_1.5px_#fff] hover:bg-white/10"}`}
              >
                {name}
              </button>
            ))}
          </div>
          <ul
            aria-label="Skills"
            className="flex flex-wrap gap-x-[0.42em] font-display text-4xl min-[901px]:text-[min(5.6vw,4.125rem)] font-bold leading-[1.12]! tracking-[-0.04em]"
          >
            {skills.map((skill: SkillCardType) => (
              <li
                key={skill.name}
                className={`transition-[color,opacity] duration-300 ${AREA_COLORS[skillAreas.indexOf(skill.category) % AREA_COLORS.length]} ${area === null || area === skill.category ? "" : "opacity-20"}`}
              >
                {skill.name}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* certificates */}
      <section aria-label="Certificates" className="light on-color bg-pink">
        <div className={`${pageClass} grid items-center gap-9 py-20 min-[901px]:grid-cols-[auto_1fr] min-[901px]:gap-14 min-[901px]:py-30`}>
        <motion.p {...reveal} className="font-display text-[44vw] min-[901px]:text-[min(27vw,21rem)] font-extrabold leading-[0.78] tracking-[-0.045em]">
          {certificatesData.length}
        </motion.p>
        <motion.div {...reveal}>
          <p className="mb-6 font-display text-[1.75rem] min-[901px]:text-[min(3.4vw,2.625rem)] font-semibold leading-[1.15] tracking-[-0.03em] text-balance">
            certificates, from Docker and AWS to Agent Skills with Anthropic.
          </p>
          <Link to="/certificates" className="btn btn-primary">Browse them</Link>
        </motion.div>
        </div>
      </section>
    </>
  );
}

export default Home;
