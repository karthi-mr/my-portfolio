import { type ReactElement, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { certificatesData } from "../data/CertificatesData.ts";
import { type ExperienceDataInput, experienceData } from "../data/ExperienceData.ts";
import { useHydrated } from "../hooks/useHydrated.ts";
import { daysIn, dayOf } from "../utils/careerDays.ts";
import { startCareerDots } from "../utils/careerDots.ts";

const BREAK_COLOR = "#6f7dff";
const JOB_COLORS: string[] = ["#b9c6ff", "#ffd34d", "#ff8463", "#7df0cb"];
// oldest first
const career: ExperienceDataInput[] = [...experienceData].reverse();
const jobs: ExperienceDataInput[] = career.filter(entry => !entry.isBreak);
const dotColor = (entry: ExperienceDataInput): string =>
  entry.isBreak ? BREAK_COLOR : JOB_COLORS[jobs.indexOf(entry) % JOB_COLORS.length];

/** certificates per year, newest first */
const YEAR_COLORS: string[] = ["#ffd34d", "#7df0cb", "#ff8463", "#b9c6ff", "#ffffff"];
const issueYears: string[] = certificatesData.flatMap(({ issued }) => issued ? [issued.slice(0, 4)] : []);
const YEARS: { year: string; count: number; percent: number; color: string }[] = [...new Set(issueYears)]
  .sort((a, b) => b.localeCompare(a))
  .map((year, i) => {
    const count: number = issueYears.filter(item => item === year).length;
    return { year, count, percent: count / issueYears.length * 100, color: YEAR_COLORS[i % YEAR_COLORS.length] };
  });

const headingClass = "font-display text-[2.625rem] min-[901px]:text-[min(6vw,5.25rem)] font-bold leading-[0.96] tracking-[-0.04em] max-w-[13em]";

/** Top of Home: one dot per day of the career. Scrolling moves the dots from the name to the jobs to the certificates. */
function CareerStage(): ReactElement {
  const stageRef = useRef<HTMLElement | null>(null);
  const [scene, setScene] = useState<number>(0);
  // the numbers depend on today's date, so they are not part of the pre-rendered page
  const hydrated: boolean = useHydrated();
  const days: number[] = useMemo(() => {
    const today = new Date();
    return career.map(entry => daysIn(entry.period, today));
  }, []);
  const total: string = days.reduce((a, b) => a + b, 0).toLocaleString("en");

  useEffect(() => startCareerDots({
    stage: stageRef.current!,
    groups: days.map((amount, i) => ({ days: amount, color: dotColor(career[i]) })),
    bars: YEARS,
    describe: (group, day) => {
      const entry: ExperienceDataInput = career[group];
      return [dayOf(entry.period, day), entry.current ? entry.position : entry.dotsLabel?.name ?? entry.companyName];
    },
    onScene: setScene,
  }), [days]);

  const sceneClass = (index: number): string => `scene ${scene === index ? "is-on" : ""}`;

  return (
    <section ref={stageRef} className="stage" data-scene={scene + 1} aria-label="My career in dots">
      <div className="stage-pin">
        <canvas aria-hidden="true" />

        {/* the day of the dot under the pointer, filled in by careerDots.ts */}
        <p aria-hidden="true" className="dot-tip" />

        {/* 1: the name */}
        <div className={sceneClass(0)}>
          <div className="scene-text is-low grid gap-6 min-[901px]:grid-cols-[1fr_auto] min-[901px]:gap-10 items-end">
            <div>
              <h1 className="font-display text-4xl max-[359px]:text-[1.7rem] min-[901px]:text-[min(4.6vw,3.875rem)] font-bold leading-none tracking-[-0.035em] max-w-[15em]">
                <span className="sr-only">Karthi, </span>Senior Data Scientist working on AI/ML
              </h1>
              <p className="mt-3.5 max-w-[34em] text-pretty text-[17px] min-[901px]:text-[19px]">
                That name is made of {hydrated ? `${total} ` : ""}dots, one for every day on my résumé so far. Scroll to sort them.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/projects" className="btn h-14! px-7! text-lg! max-[359px]:px-4! max-[359px]:text-base! bg-coral text-ink hover:brightness-110">See my work</Link>
              <Link to="/contact" className="btn h-14! px-7! text-lg! max-[359px]:px-4! max-[359px]:text-base! shadow-[inset_0_0_0_2px_#fff] hover:bg-white/10">Contact me</Link>
            </div>
          </div>
        </div>

        {/* 2: the jobs */}
        <div className={sceneClass(1)}>
          <div className="scene-text">
            <h2 className={headingClass}>From testing software to data science</h2>
          </div>
          {career.map((entry, i) => (
            <p key={entry.id} className="dot-label max-[359px]:text-[11.5px] text-[13.5px] sm:text-base max-[900px]:whitespace-nowrap">
              <b className="mr-2 min-[901px]:mr-0 min-[901px]:block font-display max-[359px]:text-[15px] text-[17px] min-[901px]:text-[21px] leading-[1.15] tracking-[-0.02em]">
                {entry.dotsLabel?.name ?? entry.companyName}
              </b>
              {entry.dotsLabel?.detail ?? entry.position}{hydrated ? `, ${days[i].toLocaleString("en")} days` : ""}
            </p>
          ))}
        </div>

        {/* 3: the certificates */}
        <div className={sceneClass(2)}>
          <div className="scene-text">
            <h2 className={headingClass}>And I keep learning</h2>
            <p className="mt-2.5 min-[901px]:mt-4 max-w-[36em] text-base min-[901px]:text-[19px]">
              The same dots, shared out by the year I earned my certificates.{" "}
              <Link to="/certificates" className="font-semibold whitespace-nowrap underline underline-offset-4">See the certificates</Link>
            </p>
          </div>
          {YEARS.map(({ year, count }) => (
            <p key={year} className="dot-label whitespace-nowrap font-display text-[15px] sm:text-[17px] font-semibold leading-none!">
              {year} <b className="tabular-nums">{count} {count === 1 ? "certificate" : "certificates"}</b>
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}

export default CareerStage;
