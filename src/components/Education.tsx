import type { ReactElement } from "react";
import type { EducationData } from "../data/EducationData.ts";

function Education({ title, name, period, major, marks }: EducationData): ReactElement {
  return (
    <div className="flex h-full flex-col gap-2">
      <div className="flex items-start justify-between gap-4">
        <h3 className="font-display text-2xl md:text-[1.75rem] font-bold leading-tight tracking-[-0.03em]">{title}</h3>
        <span className="shrink-0 rounded-full bg-ink px-3 py-1 text-sm font-semibold text-white">{marks}</span>
      </div>
      <p className="font-semibold">{name}</p>
      <p className="mt-auto pt-3 text-muted">{period}, {major}</p>
    </div>
  );
}

export default Education;
