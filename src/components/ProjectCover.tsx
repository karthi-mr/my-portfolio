import type { ReactElement } from "react";

type ProjectCoverProps = {
  title: string;
  techStacks: string[];
}

// one flat color per project
const PALETTES: { background: string; color: string }[] = [
  { background: "#2a2af5", color: "#ffffff" },
  { background: "#ffd34d", color: "#0a0a2e" },
  { background: "#7df0cb", color: "#0a0a2e" },
  { background: "#ff7450", color: "#0a0a2e" },
  { background: "#0a0a2e", color: "#b9c6ff" },
  { background: "#b9c6ff", color: "#0a0a2e" },
];

function hash(text: string): number {
  let value = 0;
  for (let i = 0; i < text.length; i++) value = (value * 31 + text.charCodeAt(i)) >>> 0;
  return value;
}

/** Generated cover shown for projects that have no screenshots. */
function ProjectCover({ title, techStacks }: ProjectCoverProps): ReactElement {
  // short title: text before an en dash / hyphen separator, e.g. "WebSockets Demo"
  const shortTitle: string = title.split(/\s[–-]\s/)[0];

  return (
    <div
      role="img"
      aria-label={title}
      className="flex h-full w-full flex-col justify-end gap-3 p-6 md:p-8"
      style={PALETTES[hash(title) % PALETTES.length]}
    >
      {/* the text sits at the bottom, leaving the top free for card badges */}
      <span className="font-display text-3xl md:text-5xl font-bold leading-[0.95] tracking-[-0.04em] line-clamp-3 pb-1">{shortTitle}</span>
      <span className="font-medium">{techStacks.slice(0, 3).join(", ")}</span>
    </div>
  );
}

export default ProjectCover;
