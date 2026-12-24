import type { ReactElement } from "react";
import { CalendarDays } from "lucide-react";
import type { EducationData } from "../data/EducationData.ts";

type EducationProps = EducationData & {
  TitleIcon: ReactElement;
}

function Education({ title, name, period, major, TitleIcon, marks }: EducationProps): ReactElement {
  return (
    <div className="flex flex-col h-full">
      {/* title, name, year */}
      <div className="flex items-start justify-between gap-3">
        <div className="grid place-items-center size-12 md:size-14 shrink-0 rounded-2xl bg-fg/5 ring-1 ring-line">
          {TitleIcon}
        </div>
        {/* marks */}
        <div
          className="px-3 py-1 text-xs md:text-sm font-semibold tracking-wide rounded-full
          bg-emerald-500/10 text-emerald-800 dark:text-emerald-400 ring-1 ring-emerald-500/25"
        >
          <span>{marks}</span>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-2">
        {/* title */}
        <h3 className="font-display text-xl md:text-2xl font-bold tracking-tight">{title}</h3>
        {/* name */}
        <p className="font-display text-sm md:text-base font-medium text-muted">{name}</p>
        <p className="flex gap-2 items-center text-xs md:text-sm font-medium text-subtle font-sans">
          <CalendarDays className="w-4 h-4" />
          <span>{period}</span>
        </p>
      </div>

      <hr className="my-4 border-line" />

      <p className="mt-auto text-sm text-muted font-sans">
        <span className="font-semibold text-fg">Major: </span>
        {major}
      </p>
    </div>
  );
}

export default Education;
