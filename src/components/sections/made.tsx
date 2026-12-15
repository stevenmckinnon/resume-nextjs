import { CopyCommand } from "@/components/crew/copy-command";
import { cn } from "@/lib/utils";
import { DATA } from "@/data/resume";
import { LABEL, LIFTED, Wrap } from "./kit";

/** Where the source is: the link the site's own project entry gives. */
export const SOURCE =
  DATA.projects.find((project) => project.name === "stevemckinnon.co.uk")
    ?.website ?? "https://github.com/stevenmckinnon/resume-nextjs";

export const MCP_ADDRESS = `${DATA.url}/mcp`;

const CODE = "font-code text-[0.85em] bg-paper-2 px-1 py-px";
const LINK = "underline decoration-2 underline-offset-[3px]";

/**
 * How the page is made, for the developers who scroll this far. Every line is
 * checked against the repository: the sprites in `scenes/`, the layout test in
 * `crew/__tests__/street-art.test.ts`, the server in `app/mcp/route.ts`.
 */
export const Made = () => {
  const rows: [string, React.ReactNode][] = [
    [
      "Sprites",
      <>
        The snail and the crab are drawn by their apps&apos; own sprite code:
        the same grids, colours and frame maths.
      </>,
    ],
    [
      "Layout",
      <>
        The street is placed by <code className={CODE}>layoutStreet()</code>,
        and a test lays it out at 270 widths, every 7px from 320px, to check
        nobody stands on anybody.
      </>,
    ],
    [
      "MCP",
      <>
        The site is also an MCP server, with five tools that read the same data
        as this page.
        <span className="mt-2.5 block max-w-[420px]">
          <CopyCommand command={MCP_ADDRESS} />
        </span>
      </>,
    ],
    [
      "Source",
      <>
        The source is public,{" "}
        <a
          href={SOURCE}
          target="_blank"
          rel="noopener noreferrer"
          className={LINK}
        >
          on GitHub
        </a>
        .
      </>,
    ],
  ];

  return (
    <section
      id="made"
      aria-labelledby="made-heading"
      className="scroll-mt-6 pt-24"
    >
      <Wrap>
        <div
          className={cn(LIFTED, "bg-card shadow-lift px-6 pt-6 pb-2 sm:px-8")}
        >
          <h2
            id="made-heading"
            className="font-display text-2xl/tight font-bold tracking-[-0.01em]"
          >
            How this page is made.
          </h2>
          <dl className="mt-4">
            {rows.map(([label, line]) => (
              <div
                key={label}
                className="border-rule flex flex-wrap gap-x-8 gap-y-1 border-t-2 py-4"
              >
                <dt className={cn(LABEL, "basis-full pt-1 sm:basis-[130px]")}>
                  {label}
                </dt>
                <dd className="text-ink-2 min-w-0 flex-[1_1_320px]">{line}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Wrap>
    </section>
  );
};
