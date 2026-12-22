import { ProductCard } from "@/components/product-card";
import { DATA } from "@/data/resume";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/resume";
import { ProjectDrawing } from "./drawings";
import { GUTTER, ROW_COLUMNS, ROW_TITLE, SECTION, Title } from "./kit";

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
      <Title
        id="things-heading"
        kicker="Three Mac apps on Homebrew, then an invoicing app and a media player on the App Store."
      >
        Things I made in my own time
      </Title>
      <div className="border-rule grid border-t @min-[640px]:grid-cols-2">
        {featured.map((project, index) => (
          <ProductCard
            key={project.name}
            project={{
              name: project.name,
              description: project.standfirst ?? project.description,
              website: project.website,
              linkLabel: project.linkLabel ?? host(project.website),
              image: project.image,
              imageAlt: project.imageAlt,
              scene: project.scene,
              install: project.install,
            }}
            tag={tagFor(project)}
            lead={index === 0}
            // Hairlines between the cards: one over each row, one down the
            // middle of a pair. The outer edges keep the page's gutter.
            className={cn(
              "border-rule",
              index === 0
                ? "@min-[640px]:col-span-2 @min-[640px]:px-[5cqw]"
                : "border-t",
              index % 2 === 1 && "@min-[640px]:pl-[5cqw]",
              index > 0 &&
                index % 2 === 0 &&
                "@min-[640px]:border-l @min-[640px]:pr-[5cqw]",
            )}
          />
        ))}
      </div>

      <h3 className="sr-only">Also shipped</h3>
      <ul>
        {others.map((project) => (
          <li
            key={project.name}
            className={cn(
              GUTTER,
              "border-rule hover:bg-paper-2 relative grid grid-cols-[52px_minmax(0,1fr)] items-center gap-y-1 border-t py-5",
              ROW_COLUMNS,
              "max-sm:gap-x-5",
            )}
          >
            <ProjectDrawing name={project.name} />
            {/* The link covers the row, so all of it can be pressed. */}
            <a
              href={project.website}
              {...(project.website.startsWith("/")
                ? {}
                : { target: "_blank", rel: "noopener noreferrer" })}
              data-measure="font-display"
              className={cn(
                ROW_TITLE,
                "w-fit underline decoration-1 underline-offset-4 after:absolute after:inset-0",
              )}
            >
              {project.name}
            </a>
            <span className="text-ink-2 col-start-2 @min-[700px]:col-start-3">
              {project.standfirst ?? project.description}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
};
