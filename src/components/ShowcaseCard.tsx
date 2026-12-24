import type { CSSProperties, ReactElement } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import type { ProjectDataInput } from "../data/ProjectsData.ts";
import { useHoverClip } from "../hooks/useHoverClip.tsx";
import { projectPath } from "../utils/ProjectUtils.ts";

type ShowcaseCardProps = {
  project: ProjectDataInput;
  background: string;
  color: string;
  image: string;
  index: number;
}

const firstSentence = (text: string): string => text.match(/^.*?[.!?](?=\s|$)/s)?.[0] ?? text;

const mediaClass = `absolute left-6 top-6 min-[901px]:left-7 min-[901px]:top-14 h-[calc(100%-1.25rem)] w-auto min-w-full max-w-none
rounded-tl-[1.125rem] object-cover object-left-top duration-500 group-hover:-translate-x-3.5 group-hover:-translate-y-3`;

/** One of the big project cards on Home; it slides over the card before it. */
function ShowcaseCard({ project, background, color, image, index }: ShowcaseCardProps): ReactElement {
  const { handlers, clip } = useHoverClip(project.clip);

  return (
    <Link
      {...handlers}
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
        <img src={image} alt="" loading="lazy" decoding="async" className={`${mediaClass} transition-transform`} />
        {clip(`${mediaClass} transition-[translate,opacity]`)}
      </div>
    </Link>
  );
}

export default ShowcaseCard;
