import type { MouseEvent, ReactElement } from "react";
import { FaGithub } from "react-icons/fa";
import { ArrowUpRight, Sparkles, Star } from "lucide-react";
import type { ProjectDataInput } from "../data/ProjectsData.ts";
import ProjectCover from "./ProjectCover.tsx";
import { colorCard } from "../utils/palette.ts";
import { useHoverClip } from "../hooks/useHoverClip.tsx";
import TechChip from "./TechChip.tsx";
import { fallbackToOriginal, toThumbnailUrl } from "../utils/ImageUtils.ts";

type ProjectCardProps = {
  projectData: ProjectDataInput;
  onView: (projectData: ProjectDataInput) => void;
  /** position in the full list: decides the card's color */
  colorIndex: number;
  /** heading level of the title: 2 on the Projects page, 3 inside another section */
  headingLevel?: 2 | 3;
}

/** how many technologies to show on the card before "+N more" */
const VISIBLE_TECH_COUNT = 3;

function ProjectCard(
  {
    projectData,
    onView,
    colorIndex,
    headingLevel = 2,
  }: ProjectCardProps
): ReactElement {
  const imageClass = "w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105";
  const coverImage: string | undefined = projectData.coverImage ?? projectData.projectImageLinks[0]?.projectImageLink;
  const { handlers, clip } = useHoverClip(projectData.clip);
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const hiddenTechCount: number = Math.max(projectData.techStacks.length - VISIBLE_TECH_COUNT, 0);

  // clicking anywhere on the card opens the details (links and buttons keep their own action);
  // keyboard users use the "View Details" button
  function handleCardClick(e: MouseEvent<HTMLElement>): void {
    if ((e.target as HTMLElement).closest("a, button")) return;
    onView(projectData);
  }

  return (
    <article
      {...handlers}
      onClick={handleCardClick}
      className={`group relative h-full flex flex-col overflow-hidden rounded-[1.375rem] card-hover cursor-pointer ${colorCard(colorIndex)}`}
    >
      {/* image */}
      <div className="relative aspect-[16/10] overflow-hidden">
        {coverImage ? (
          <img
            src={toThumbnailUrl(coverImage, 720)}
            onError={fallbackToOriginal(coverImage)}
            alt={projectData.coverImage ? `Preview of ${projectData.projectTitle}` : projectData.projectImageLinks[0].imageTitle}
            loading="lazy"
            decoding="async"
            className={imageClass}
          />
        ) : (
          <div className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-105">
            <ProjectCover title={projectData.projectTitle} techStacks={projectData.techStacks} />
          </div>
        )}

        {clip("absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-300")}

        {/* badges */}
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {projectData.featured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-sun px-2.5 py-1 text-xs font-bold text-ink">
                <Star size={12} className="fill-current" />
                Featured
              </span>
            )}
            {projectData.category && (
              <span className="rounded-full bg-ink px-2.5 py-1 text-xs font-semibold text-white">
                {projectData.category}
              </span>
            )}
            {projectData.builtWith && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#ad5130] px-2.5 py-1 text-xs font-semibold text-white">
                <Sparkles size={12} aria-hidden="true" />
                Built with {projectData.builtWith}
              </span>
            )}
          </div>
          {projectData.demoUrl && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ink px-2.5 py-1 text-xs font-semibold text-white">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
                <span className="relative inline-flex size-1.5 rounded-full bg-emerald-400" />
              </span>
              Live Demo
            </span>
          )}
        </div>
      </div>

      <div className="flex grow flex-col p-6 md:p-8">
        {/* project title */}
        <Heading className="font-display text-2xl md:text-[1.75rem] font-bold leading-[1.1] tracking-[-0.03em]">{projectData.projectTitle}</Heading>
        <p className="mt-3 text-muted line-clamp-3">{projectData.projectDescription}</p>

        {/* tech stack */}
        <div className="mt-4 flex flex-wrap gap-2">
          {projectData.techStacks.slice(0, VISIBLE_TECH_COUNT).map((techStack) => (
            <TechChip key={techStack} name={techStack} />
          ))}
          {hiddenTechCount > 0 && (
            <span className="chip" title={projectData.techStacks.slice(VISIBLE_TECH_COUNT).join(", ")}>
              +{hiddenTechCount} more
            </span>
          )}
        </div>

        <div className="mt-auto pt-6 flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onView(projectData)}
            aria-label={`View details of ${projectData.projectTitle}`}
          >
            View Details
          </button>
          <a
            href={projectData.projectGitHubLink}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary btn-sm group/gh"
          >
            <FaGithub aria-hidden="true" size={15} />
            View GitHub
            <ArrowUpRight size={14} className="opacity-60 transition-transform group-hover/gh:translate-x-0.5 group-hover/gh:-translate-y-0.5" />
          </a>
        </div>
      </div>
    </article>
  );
}

export default ProjectCard;
