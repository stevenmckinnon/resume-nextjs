import { Contact } from "@/components/contact";
import { GitHubActivity } from "@/components/github-activity";
import { Hero } from "@/components/hero";
import { OtherJob } from "@/components/other-job";
import { ProjectIndex } from "@/components/project-index";
import { ProjectPillar } from "@/components/project-pillar";
import { ProjectTile } from "@/components/project-tile";
import { Reveal } from "@/components/reveal";
import { Rundown } from "@/components/rundown";
import { SectionHeading } from "@/components/section-heading";
import { SkillsSection } from "@/components/skills-section";
import { DATA } from "@/data/resume";
import type { Project } from "@/types/resume";

const Column = ({ children }: { children: React.ReactNode }) => (
  <div
    data-fx-column
    className="@container mx-auto w-full max-w-[1440px] px-4 md:px-10"
  >
    {children}
  </div>
);

export default function Page() {
  // Two tiers. A project that is the public side of a pillar gets an image
  // tile in that pillar's row; everything else is a row in a compact list.
  const projects: Project[] = [...(DATA.projects ?? [])];
  const pillars = DATA.pillars.map((pillar) => ({
    pillar,
    projects: projects.filter((project) => project.pillar === pillar.id),
  }));
  const others = projects.filter((project) => !project.pillar);
  const [lead, ...paragraphs] = DATA.summary.split("\n\n");

  return (
    <>
      <Hero />

      <Column>
        <section
          id="about"
          aria-labelledby="about-heading"
          className="short:mb-20 mb-24 flex flex-col gap-10 md:mb-40"
        >
          <Reveal>
            <SectionHeading id="about-heading" title="About" />
          </Reveal>

          <div className="grid grid-cols-1 gap-x-16 gap-y-12 lg:grid-cols-12">
            <Reveal className="flex flex-col gap-5 lg:col-span-6">
              <p
                data-fx="type contrast"
                className="text-foreground text-2xl/snug font-semibold tracking-tight text-balance md:text-3xl/snug"
              >
                {lead}
              </p>
              {paragraphs.map((paragraph, index) => (
                <p
                  key={paragraph}
                  className={`text-muted-foreground max-w-[60ch] text-lg/relaxed text-pretty ${index > 0 ? "short:hidden" : ""}`}
                >
                  {paragraph}
                </p>
              ))}
            </Reveal>

            <Reveal
              order={1}
              className="flex scroll-mt-24 flex-col gap-6 lg:col-span-6"
            >
              <section id="skills" aria-labelledby="skills-heading">
                <h3
                  id="skills-heading"
                  className="text-foreground font-display mb-5 text-3xl font-bold tracking-tight md:text-4xl"
                >
                  Skills
                </h3>
                <SkillsSection />
              </section>
            </Reveal>
          </div>

          <Reveal order={2}>
            <dl className="grid grid-cols-1 gap-x-10 gap-y-6 sm:grid-cols-3">
              {DATA.highlights.map(({ value, label }) => (
                <div key={label} className="flex flex-col gap-1">
                  <dt className="text-muted-foreground max-w-[26ch] text-base/snug">
                    {label}
                  </dt>
                  <dd className="text-foreground font-display order-first text-[clamp(3.5rem,9cqw,7.5rem)] leading-none font-bold tracking-[-0.025em] tabular-nums">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </section>

        <section
          id="work"
          aria-labelledby="work-heading"
          className="short:mb-20 mb-24 flex flex-col gap-10 md:mb-40"
        >
          <Reveal>
            <SectionHeading
              id="work-heading"
              title="Experience"
              kicker="Five roles, three companies, one recurring theme: the UI foundations other people build on."
            />
          </Reveal>

          <Rundown />

          <Reveal>
            <section
              id="education"
              aria-labelledby="education-heading"
              className="flex scroll-mt-24 flex-col gap-1 px-5 md:px-8"
            >
              <h3
                id="education-heading"
                className="text-muted-foreground text-base font-semibold"
              >
                Education
              </h3>
              {DATA.education.map((education) => (
                <p
                  key={education.school}
                  className="text-foreground text-lg/snug"
                >
                  {education.degree},{" "}
                  <a
                    href={education.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-primary-accent font-semibold underline-offset-4 transition-colors hover:underline"
                  >
                    {education.school}
                  </a>
                  . {education.start} to {education.end}.
                </p>
              ))}
            </section>
          </Reveal>
        </section>

        <section
          id="projects"
          aria-labelledby="projects-heading"
          className="short:mb-20 mb-24 md:mb-40"
        >
          <Reveal>
            <SectionHeading
              id="projects-heading"
              title="Projects"
              kicker="The day job is behind a firewall. These are the same three things, in the open."
              className="short:mb-8 mb-10 md:mb-16"
            />
          </Reveal>

          <div className="short:gap-12 flex flex-col gap-20 md:gap-28">
            {pillars.map(({ pillar, projects }) => (
              <ProjectPillar
                key={pillar.id}
                pillar={pillar}
                projects={projects}
              />
            ))}
          </div>

          {others.length > 0 && (
            <>
              <div className="short:hidden mt-20 md:mt-28">
                <Reveal>
                  <ProjectIndex projects={others} />
                </Reveal>
              </div>
              {/* The short version has no list: the rest are names and
                  sentences in the same three columns as the rows above. */}
              <div className="short:grid mt-12 hidden grid-cols-1 gap-x-8 gap-y-6 md:grid-cols-2 lg:grid-cols-3">
                {others.map((project) => (
                  <ProjectTile key={project.name} project={project} />
                ))}
              </div>
            </>
          )}
        </section>

        <GitHubActivity />
      </Column>

      {/* Deliberately outside the column: this section runs edge to edge, which
          it cannot do from inside a max-width container. */}
      <OtherJob />

      <Column>
        <Contact />
      </Column>
    </>
  );
}
