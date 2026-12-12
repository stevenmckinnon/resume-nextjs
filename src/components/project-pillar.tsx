import { ProjectTile } from "@/components/project-tile";
import { Reveal } from "@/components/reveal";
import type { Pillar, Project } from "@/types/resume";
import Link from "next/link";

/**
 * One of the three things Steve works on, as a row: what it is at work on the
 * left, and the two versions of it anyone can open on the right.
 *
 * The left column is the half of the claim that cannot be shown, since the
 * day job is behind a firewall. Standing it beside projects that can be
 * opened is the point of the row: the sentence makes a claim and the tiles
 * are the nearest thing to evidence for it.
 *
 * The short version keeps the row and drops the pictures, which the tiles do
 * for themselves.
 */
export const ProjectPillar = ({
  pillar,
  projects,
}: {
  pillar: Pillar;
  projects: Project[];
}) => {
  const headingId = `pillar-${pillar.id}`;

  return (
    <section
      aria-labelledby={headingId}
      className="short:gap-y-6 grid grid-cols-1 gap-x-8 gap-y-10 md:grid-cols-2 lg:grid-cols-3"
    >
      <Reveal className="flex flex-col gap-4 md:col-span-2 lg:col-span-1 lg:pr-6">
        <h3
          id={headingId}
          className="text-foreground font-display short:text-3xl short:lg:text-4xl text-4xl leading-none font-bold tracking-tight lg:text-5xl"
        >
          {pillar.name}
        </h3>
        <div className="flex flex-col gap-1.5">
          <p className="text-primary-accent font-mono text-xs tracking-wide uppercase">
            At JPMorgan Chase
          </p>
          <p className="text-muted-foreground max-w-[44ch] text-base/relaxed text-pretty">
            {pillar.atWork}
          </p>
        </div>
        {pillar.also && (
          // The footer it points at is not in the short version.
          <Link
            href={pillar.also.href}
            className="text-foreground hover:text-primary-accent short:hidden w-fit py-0.5 text-sm font-semibold underline decoration-2 underline-offset-[6px] transition-colors"
          >
            {pillar.also.label}
          </Link>
        )}
      </Reveal>

      {projects.map((project, index) => (
        <Reveal key={project.name} order={index + 1}>
          <ProjectTile project={project} as="h4" />
        </Reveal>
      ))}
    </section>
  );
};
