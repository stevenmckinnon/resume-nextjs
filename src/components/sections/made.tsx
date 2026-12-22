import { CopyCommand } from "@/components/copy-command";
import { cn } from "@/lib/utils";
import { DATA } from "@/data/resume";
import { GUTTER, LINK, SECTION, Title } from "./kit";

/** Where the source is: the link the site's own project entry gives. */
export const SOURCE =
  DATA.projects.find((project) => project.name === "stevemckinnon.co.uk")
    ?.website ?? "https://github.com/stevenmckinnon/resume-nextjs";

export const MCP_ADDRESS = `${DATA.url}/mcp`;

/**
 * How the page is made, for the developers who scroll this far. Every line is
 * checked against the repository: the button in `components/measurements.tsx`,
 * the demos in `components/scenes/`, the server in `app/mcp/route.ts`.
 */
export const Made = () => {
  const rows: [string, React.ReactNode][] = [
    [
      "Measurements",
      <>
        Press Show the measurements and every size you see is read from your
        browser there and then. None of them is written down anywhere.
      </>,
    ],
    [
      "Demos",
      <>
        The three Mac apps play the demos from their own sites, live rather than
        as video. If you have asked for less motion you get a still.
      </>,
    ],
    [
      "MCP",
      <>
        The site is also an MCP server, with five tools that read the same data
        as this page.
        <span className="mt-3 block">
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
    <section id="made" aria-labelledby="made-heading" className={SECTION}>
      <Title id="made-heading">How this page is made</Title>
      <dl>
        {rows.map(([label, line]) => (
          <div
            key={label}
            className={cn(
              GUTTER,
              "border-rule grid gap-x-7 gap-y-1 border-t py-5 @min-[700px]:grid-cols-[132px_minmax(0,62ch)]",
            )}
          >
            <dt className="font-medium">{label}</dt>
            <dd className="text-ink-2 min-w-0">{line}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
};
