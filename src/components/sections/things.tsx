import { ProductCard } from "@/components/crew/product-card";
import { DATA } from "@/data/resume";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/resume";
import { HEADING, KICKER, LABEL, SECTION, Wrap } from "./kit";

const host = (url: string) =>
  url.replace(/^https?:\/\//, "").replace(/\/.*$/, "");

/** What a platform is called on a card: what the thing is, not the jargon. */
const KIND: Record<string, string> = {
  macOS: "Mac app",
  Web: "Web app",
};

/** The label on a card: what the thing is, from where it runs. */
export const tagFor = (project: Pick<Project, "platform">) =>
  project.platform
    ? (KIND[project.platform] ?? project.platform.replaceAll(" · ", ", "))
    : "Web app";

/**
 * The featured projects as cards, the first of them the lead and the rest in
 * pairs, then the listed others as rows under Also shipped.
 */
export const Things = () => {
  const featured = DATA.projects.filter((project) => project.featured);
  const others = DATA.projects.filter(
    (project) => !project.featured && project.listed !== false,
  );

  return (
    <section id="things" aria-labelledby="things-heading" className={SECTION}>
      <Wrap>
        <h2 id="things-heading" className={HEADING}>
          Things I made in my own time.
        </h2>
        <p className={KICKER}>
          Three Mac apps on Homebrew, then an invoicing app and a media player
          on the App Store.
        </p>
        <div className="mt-16 grid grid-cols-1 gap-8 min-[800px]:grid-cols-2 min-[800px]:gap-y-14">
          {featured.map((project, index) => (
            <ProductCard
              key={project.name}
              project={{
                name: project.name,
                description: project.standfirst ?? project.description,
                website: project.website,
                linkLabel: project.linkLabel ?? `Open ${host(project.website)}`,
                image: project.image,
                imageAlt: project.imageAlt,
                scene: project.scene,
                install: project.install,
              }}
              tag={tagFor(project)}
              sitter={
                project.scene === "snag"
                  ? "snail"
                  : project.scene === "bin-man"
                    ? "crab"
                    : undefined
              }
              lead={index === 0}
              // The lead keeps room under it for the crab on the card below.
              className={cn(
                index === 0 && "min-[800px]:col-span-2 min-[800px]:mb-18",
              )}
            />
          ))}
        </div>

        <h3 className={cn(LABEL, "mt-12 leading-tight sm:mt-14")}>
          Also shipped
        </h3>
        <ul className="border-ink mt-3 border-b-3">
          {others.map((project) => (
            <li
              key={project.name}
              className="border-ink flex flex-wrap gap-x-8 gap-y-0.5 border-t-3 py-3"
            >
              <a
                href={project.website}
                {...(project.website.startsWith("/")
                  ? {}
                  : { target: "_blank", rel: "noopener noreferrer" })}
                className="font-display flex-[0_0_210px] text-lg/tight font-bold underline decoration-2 underline-offset-[3px] sm:text-xl/tight"
              >
                {project.name}
              </a>
              <span className="text-ink-2 min-w-0 flex-[1_1_320px] text-sm/normal sm:text-base">
                {project.standfirst ?? project.description}
              </span>
            </li>
          ))}
        </ul>
      </Wrap>
    </section>
  );
};
