import type { ReactElement } from "react";

type ProjectCoverProps = {
  title: string;
  techStacks: string[];
}

/** Generated cover for projects that have no screenshots: the title on dark blue. */
function ProjectCover({ title, techStacks }: ProjectCoverProps): ReactElement {
  // short title: text before an en dash / hyphen separator, e.g. "WebSockets Demo"
  const shortTitle: string = title.split(/\s[–-]\s/)[0];

  return (
    <div
      role="img"
      aria-label={title}
      className="flex h-full w-full flex-col justify-end gap-3 bg-ink p-6 md:p-8 text-white"
    >
      {/* the text sits at the bottom, leaving the top free for card badges */}
      <span className="font-display text-3xl md:text-5xl font-bold leading-[0.95] tracking-[-0.04em] line-clamp-3 pb-1">{shortTitle}</span>
      <span className="font-medium">{techStacks.slice(0, 3).join(", ")}</span>
    </div>
  );
}

export default ProjectCover;
