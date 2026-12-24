import type { ReactElement } from "react";
import type { ExperienceDataInput } from "../data/ExperienceData.ts";

/** One job (or break) on the Experience page: period and place on the left, what I did on the right. */
function ExperienceCard({ companyName, position, period, location, stints, current, isBreak, keyPoints }: ExperienceDataInput): ReactElement {
  return (
    <div className="grid gap-4 md:grid-cols-[15rem_1fr] md:gap-10">
      <div className="text-muted">
        <p>{period}</p>
        {location && <p>{location}</p>}
      </div>

      <div className="min-w-0">
        <h2 className={`flex flex-wrap items-center gap-x-3 gap-y-1 font-display font-bold leading-tight tracking-[-0.03em] ${isBreak
          ? "text-xl md:text-2xl"
          : "text-2xl md:text-[2rem]"}`}
        >
          {companyName}
          {current && <span className="rounded-full bg-ink px-3 py-1 font-sans text-sm font-semibold tracking-normal text-white">Current</span>}
        </h2>
        {position && <p className="mt-1.5 text-lg font-semibold">{position}</p>}

        {/* separate stints at the same company (e.g. full time, then part time) */}
        {stints && stints.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2" aria-label="Periods">
            {stints.map(stint => (
              <li key={stint.label} className="chip text-sm!">
                <span className="font-semibold text-fg">{stint.label}</span>
                <span>{stint.period}</span>
              </li>
            ))}
          </ul>
        )}

        {isBreak
          ? keyPoints.map((point: string) => <p key={point} className="mt-2 max-w-[44em] text-muted">{point}</p>)
          : keyPoints.length > 0 && (
            <ul className="mt-5 grid max-w-[46em] gap-2.5">
              {keyPoints.map((point: string) => (
                <li key={point} className="relative pl-6 before:absolute before:left-0 before:top-[0.6em] before:size-2 before:rounded-full before:bg-accent">
                  {point}
                </li>
              ))}
            </ul>
          )}
      </div>
    </div>
  );
}

export default ExperienceCard;
