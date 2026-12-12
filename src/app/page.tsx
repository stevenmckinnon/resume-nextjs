import { Actor } from "@/components/crew/actor";
import { Fluff, type DraftPiece } from "@/components/crew/fluff";
import { pixelButton } from "@/components/crew/pixel-button";
import { ProductCard } from "@/components/crew/product-card";
import { Street } from "@/components/crew/street";
import { DATA } from "@/data/resume";
import { calculateYearsOfExperience, cn } from "@/lib/utils";
import type { Project, WorkExperience } from "@/types/resume";
import Image from "next/image";

const Wrap = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <div className={cn("mx-auto w-full max-w-[1160px] px-6", className)}>
    {children}
  </div>
);

const RoleLines = ({ lines }: { lines: string[] }) => (
  <ul className="text-ink-2 marker:text-ink mt-1.5 list-[square] space-y-1 pl-5">
    {lines.map((line) => (
      <li key={line}>{line}</li>
    ))}
  </ul>
);

const ROW = "border-ink flex flex-wrap gap-x-8 gap-y-1 border-t-3 py-5";
const ROW_LABEL = "font-pixel basis-full pt-1 text-sm/[1.6] sm:basis-[210px]";
const ROW_TITLE = "font-display text-2xl/tight font-bold tracking-[-0.01em]";

/** One role: when, what, and what he did there. */
const Role = ({
  role,
  open,
  as: Tag = "li",
}: {
  role: WorkExperience;
  /** Every line shown. Otherwise one line, and the rest behind a disclosure. */
  open?: boolean;
  as?: "li" | "div";
}) => {
  const [first, ...rest] = bullets(role.description);
  return (
    <Tag className={ROW}>
      <p className={ROW_LABEL}>
        {shortMonth(role.start)} to {role.end ? shortMonth(role.end) : "now"}
      </p>
      <div className="min-w-0 flex-[1_1_320px]">
        <h3 className={ROW_TITLE}>
          {role.title}, {role.company}
        </h3>
        <p className="text-ink-2">{first}</p>
        {rest.length > 0 &&
          (open ? (
            <RoleLines lines={rest} />
          ) : (
            <details className="mt-2">
              <summary className="font-pixel w-fit cursor-pointer py-1.5 text-[13px]/none underline underline-offset-[3px]">
                The rest
                <span className="sr-only">
                  {" "}
                  of {role.title}, {role.company}
                </span>
              </summary>
              <RoleLines lines={rest} />
            </details>
          ))}
      </div>
    </Tag>
  );
};

const HEADING =
  "font-display text-[clamp(36px,5vw,64px)]/[0.98] font-extrabold tracking-[-0.03em] text-balance";
const KICKER = "text-ink-2 mt-3.5 max-w-[58ch]";
const SECTION = "scroll-mt-6 pt-24";

const WORDS = [
  "no",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
  "twenty",
];
const inWords = (count: number) => WORDS[count] ?? String(count);

// Counted when the module loads, as the summary in resume.tsx is: a date read
// during render would make the page impossible to prerender.
const YEARS = calculateYearsOfExperience("2014-06-30");

/** "February 2024" as "Feb 2024". */
const shortMonth = (value: string) =>
  value.replace(/^([A-Za-z]{3})[a-z]*/, "$1");
const yearOf = (value: string) => value.match(/\d{4}/)?.[0] ?? value;
const bullets = (description: WorkExperience["description"]) =>
  Array.isArray(description) ? description : description ? [description] : [];
const host = (url: string) =>
  url.replace(/^https?:\/\//, "").replace(/\/.*$/, "");

/** The label on a card: the line of work it belongs to, or failing that where it runs. */
const tagFor = (project: Project) =>
  DATA.pillars.find((pillar) => pillar.id === project.pillar)?.name ??
  project.platform?.replaceAll(" · ", ", ") ??
  "Web";

export default function Page() {
  const [opening, , closing] = DATA.summary.split("\n\n");
  const [current, ...earlier] = DATA.work;
  // The skills by their group, in the order the data lists them.
  const skillGroups = [...new Set(DATA.skills.map((skill) => skill.group))].map(
    (group) =>
      [
        group,
        DATA.skills
          .filter((skill) => skill.group === group)
          .map((skill) => skill.name),
      ] as const,
  );
  const featured = DATA.projects.filter((project) => project.featured);
  const others = DATA.projects.filter((project) => !project.featured);
  const find = (name: string) =>
    DATA.projects.find((project) => project.name === name);
  const camera = DATA.otherWork.filter(
    (job) => job.title === "Camera Operator",
  );
  const cameraLine = camera[0]?.description;
  // "Live, no second take, ..." is the part worth saying large.
  const [, live] =
    typeof cameraLine === "string"
      ? (cameraLine.match(/^[^.]+\.\s*(.+)$/) ?? [])
      : [];

  // The sentence the crab edits. Everything it leaves standing is backed up
  // further down the page; everything it bins is the kind of thing that isn't.
  const draft: DraftPiece[] = [
    { text: "I'm a " },
    { text: "passionate, ", fluff: true },
    { text: "results-driven ", fluff: true },
    { text: "front-end developer" },
    { text: " and thought leader", fluff: true },
    { text: ` with ${inWords(YEARS)} years of ` },
    { text: "leveraging synergies and ", fluff: true },
    { text: "building what other teams build with" },
    { text: ", wearing many hats", fluff: true },
    { text: "." },
  ];

  return (
    <div className="text-lg/[1.55]">
      <section aria-labelledby="hero-heading" className="pt-9">
        <Wrap>
          <div className="flex flex-wrap items-end justify-between gap-x-14 gap-y-7">
            <h1
              id="hero-heading"
              className="font-display max-w-[11ch] flex-[999_1_520px] text-[clamp(46px,7vw,100px)]/[0.92] font-extrabold tracking-[-0.035em] text-balance"
            >
              I build what other teams build with.
            </h1>
            <div className="max-w-[400px] flex-[1_1_300px]">
              <p className="text-xl/[1.45]">
                I&apos;m Steve, a {current.title} at {current.company}.
                Component libraries, developer tooling and AI tools. The snail
                and the crab are mine too.
              </p>
              <div className="mt-5.5 flex flex-wrap gap-3.5">
                <a href="#hello" className={pixelButton("hi")}>
                  Say hello
                </a>
                <a href="#things" className={pixelButton()}>
                  See what I made
                </a>
              </div>
            </div>
          </div>
        </Wrap>
        <Street
          snag={{ label: "Snag", href: find("Snag")?.website ?? "#things" }}
          binMan={{
            label: "Bin Man",
            href: find("Bin Man")?.website ?? "#things",
          }}
        />
      </section>

      <section id="fluff" aria-labelledby="fluff-heading" className={SECTION}>
        <Wrap>
          <h2 id="fluff-heading" className={HEADING}>
            My CV, before the crew got to it.
          </h2>
          <Fluff draft={draft} />
        </Wrap>
      </section>

      <section id="work" aria-labelledby="work-heading" className={SECTION}>
        <Wrap>
          <h2 id="work-heading" className={HEADING}>
            What&apos;s left is true.
          </h2>
          <p className={KICKER}>
            The day job is behind a firewall, so there are no screenshots of it.
            These are the figures I can give you.
          </p>
          <dl className="mt-10 grid grid-cols-[repeat(auto-fit,minmax(min(100%,250px),1fr))] gap-7">
            {DATA.highlights.map(({ value, label }) => (
              <div
                key={label}
                className="bg-card shadow-lift flex flex-col items-start px-6 pt-5.5 pb-6"
              >
                <dt className="mt-2.5 font-semibold">{label}</dt>
                <dd className="font-display order-first text-[clamp(64px,7vw,96px)]/[0.9] font-extrabold tracking-[-0.04em]">
                  {value}
                </dd>
                <dd className="border-stamp text-stamp font-code mt-3.5 -rotate-3 border-2 px-2 py-1.5 text-xs/none font-semibold tracking-[0.08em] uppercase">
                  Checked
                </dd>
              </div>
            ))}
          </dl>
          {/* Listed AI first in the data; here in the order the headline says them. */}
          <div className="mt-14 grid grid-cols-[repeat(auto-fit,minmax(min(100%,280px),1fr))] gap-x-10 gap-y-3">
            {[...DATA.pillars].reverse().map((pillar) => (
              <div key={pillar.id}>
                <h3 className="border-ink font-pixel mb-3 border-b-3 pb-2.5 text-lg/tight font-normal">
                  {pillar.name}
                </h3>
                <p>{pillar.atWork}</p>
              </div>
            ))}
          </div>
          {/* The role he is in now, in full. The earlier ones are further down. */}
          <div className="border-ink mt-14 border-b-3">
            <Role role={current} open as="div" />
          </div>
        </Wrap>
      </section>

      <section id="things" aria-labelledby="things-heading" className={SECTION}>
        <Wrap>
          <h2 id="things-heading" className={HEADING}>
            Things I made in my own time.
          </h2>
          <p className={KICKER}>
            Three Mac apps on Homebrew, then an invoicing app and a media player
            on the App Store.
          </p>
          <div className="mt-19 grid grid-cols-6 gap-x-8 gap-y-16">
            {featured.map((project, index) => {
              const lead = Boolean(project.scene);
              const last = index === featured.length - 1;
              return (
                <ProductCard
                  key={project.name}
                  project={{
                    name: project.name,
                    // A project's standfirst is its one-sentence version, where it has one.
                    description:
                      project.standfirst ?? project.description,
                    website: project.website,
                    linkLabel:
                      project.linkLabel ?? `Open ${host(project.website)}`,
                    image: project.image,
                    imageAlt: project.imageAlt,
                    imageFocus: project.imageFocus,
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
                  // The ones with demos stay the biggest things here; the rest lie on their sides.
                  row={lead ? undefined : last ? "md" : "lg"}
                  className={cn(
                    "col-span-6 min-[800px]:col-span-3",
                    lead && "min-[1140px]:col-span-2",
                    !lead && last && "min-[800px]:max-[1139px]:col-span-6",
                  )}
                />
              );
            })}
          </div>

          <h3 className="font-pixel mt-16 text-lg/tight font-normal">
            Also shipped
          </h3>
          <ul className="border-ink mt-3 border-b-3">
            {others.map((project) => (
              <li
                key={project.name}
                className="border-ink flex flex-wrap gap-x-8 gap-y-1 border-t-3 py-4"
              >
                <a
                  href={project.website}
                  {...(project.website.startsWith("/")
                    ? {}
                    : { target: "_blank", rel: "noopener noreferrer" })}
                  className="font-display flex-[0_0_210px] text-xl/tight font-bold underline decoration-2 underline-offset-[3px]"
                >
                  {project.name}
                </a>
                <span className="text-ink-2 min-w-0 flex-[1_1_320px]">
                  {project.description}
                </span>
              </li>
            ))}
          </ul>
        </Wrap>
      </section>

      <section id="before" aria-labelledby="before-heading" className={SECTION}>
        <Wrap>
          <h2 id="before-heading" className={HEADING}>
            Before this.
          </h2>
          <p className={KICKER}>
            {opening} {closing}
          </p>
          <ol className="border-ink mt-9 border-b-3">
            {earlier.map((role) => (
              <Role key={`${role.company}-${role.start}`} role={role} />
            ))}
            {DATA.education.map((education) => (
              <li key={education.school} className={ROW}>
                <p className={ROW_LABEL}>
                  {yearOf(education.start)} to {yearOf(education.end)}
                </p>
                <div className="min-w-0 flex-[1_1_320px]">
                  <h3 className={ROW_TITLE}>{education.degree}</h3>
                  <p className="text-ink-2">{education.school}.</p>
                </div>
              </li>
            ))}
            {/* What all of that was built with, said once and plainly. */}
            <li className={ROW}>
              <p className={ROW_LABEL}>Throughout</p>
              <div className="min-w-0 flex-[1_1_320px]">
                <h3 className={ROW_TITLE}>What I work in</h3>
                <dl className="text-ink-2 mt-1 space-y-1">
                  {skillGroups.map(([group, names]) => (
                    <div key={group}>
                      <dt className="text-ink inline font-semibold">
                        {group}:{" "}
                      </dt>
                      <dd className="inline">{names.join(", ")}.</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </li>
          </ol>
        </Wrap>
      </section>

      <section
        id="evenings"
        aria-labelledby="evenings-heading"
        className={SECTION}
      >
        <Wrap>
          <h2 id="evenings-heading" className={HEADING}>
            Evenings and weekends.
          </h2>
          <div className="bg-night text-paper shadow-lift mt-11 flex flex-wrap items-stretch">
            <div className="relative min-h-[320px] min-w-0 flex-[1_1_380px] sm:min-h-[460px]">
              <Image
                src="/wr-camera.jpg"
                alt="Looking past a broadcast camera into a full arena, a wrestling ring lit below."
                fill
                sizes="(min-width: 800px) 560px, 92vw"
                className="object-cover object-[50%_60%]"
              />
            </div>
            <div className="flex min-w-0 flex-[1_1_340px] flex-col justify-between gap-7 px-9 py-10">
              <p className="font-display text-[clamp(34px,4.4vw,60px)]/[0.98] font-extrabold tracking-[-0.03em]">
                {live ?? "Live, no second take."}
              </p>
              <div className="flex items-end justify-between gap-5">
                <p className="max-w-[26ch]">
                  I&apos;m a broadcast camera operator for{" "}
                  {camera
                    .map((job) => job.shortName ?? job.company)
                    .join(" and ")}
                  .
                </p>
                <Actor
                  who="steve"
                  mood="camera"
                  className="w-[110px] flex-none"
                />
              </div>
            </div>
          </div>
        </Wrap>
      </section>
    </div>
  );
}
