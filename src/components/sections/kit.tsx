import { cn } from "@/lib/utils";
import type { WorkExperience } from "@/types/resume";

// The page is one ruled sheet: every section and row runs the full width of
// the column with a hairline over it, and the text in it starts on the same
// gutter. Sizes follow the column (`cqw`, `@` variants), not the window,
// because the aside takes a share of the window.

/** The space either side of the text in a section or a row. */
export const GUTTER = "px-5 @min-[640px]:px-[5cqw]";
export const SECTION = "border-rule border-t";
export const HEADING =
  "font-display w-fit text-[clamp(38px,5.8cqw,62px)]/none text-balance";
export const KICKER = "text-ink-2 mt-3 max-w-[58ch] text-balance";
export const LINK =
  "underline decoration-1 underline-offset-4 hover:decoration-2";
/** A small label, a date, or what a thing is. */
export const LABEL = "text-ink-2 text-[15px]/normal";

/** The three columns of a row, the same in every list down the page. */
export const ROW_COLUMNS =
  "gap-x-7 @min-[700px]:grid-cols-[132px_minmax(0,1fr)_minmax(0,1.2fr)]";
/** A row: when or what, its name, and the words for it, on one baseline. */
export const ROW = cn(
  GUTTER,
  ROW_COLUMNS,
  "border-rule grid items-baseline gap-y-1.5 border-t py-6",
);
export const ROW_TITLE = "font-display text-[28px]/[1.08] text-balance";

/** The button, and a link that looks like one. `solid` is the main one. */
export const button = (tone: "solid" | "line" = "line", className?: string) =>
  cn(
    "inline-flex min-h-11 cursor-pointer items-center justify-center border border-ink px-5 py-2 font-medium no-underline disabled:cursor-default disabled:opacity-60",
    tone === "solid"
      ? "bg-ink text-paper hover:bg-ink-2"
      : "text-ink hover:bg-paper-2",
    className,
  );

/** A section's title row, on the gutter. */
export const Title = ({
  id,
  children,
  kicker,
}: {
  id: string;
  children: React.ReactNode;
  kicker?: React.ReactNode;
}) => (
  <div className={cn(GUTTER, "pt-13 pb-7")}>
    <h2 id={id} data-measure="font-display" className={HEADING}>
      {children}
    </h2>
    {kicker && <p className={KICKER}>{kicker}</p>}
  </div>
);

/** "February 2024" as "Feb 2024". */
export const shortMonth = (value: string) =>
  value.replace(/^([A-Za-z]{3})[a-z]*/, "$1");

/** A title whose hyphenated words stay whole: "Front-End" does not split. */
const unbroken = (title: string) =>
  title.split(/(\S+-\S+)/).map((part, index) =>
    index % 2 ? (
      <span key={index} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  );

const bullets = (description: WorkExperience["description"]) =>
  Array.isArray(description) ? description : description ? [description] : [];

const RoleLines = ({ lines }: { lines: string[] }) => (
  <ul className="mt-2.5">
    {lines.map((line) => (
      <li key={line} className="border-rule border-t py-2.5">
        {line}
      </li>
    ))}
  </ul>
);

/** One role: when, what, and what he did there. */
export const Role = ({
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
      <p className={LABEL}>
        {/* Two pieces that do not break, so a month keeps its year. */}
        <span className="whitespace-nowrap">{shortMonth(role.start)}</span>{" "}
        <span className="whitespace-nowrap">
          to {role.end ? shortMonth(role.end) : "now"}
        </span>
      </p>
      <h3>
        <span data-measure="font-display" className={cn(ROW_TITLE, "block")}>
          {unbroken(role.title)}
          <span className="sr-only">, </span>
        </span>
        <span className={cn(LABEL, "mt-1 block")}>{role.company}</span>
      </h3>
      <div className="min-w-0">
        <p className={cn(!open && "text-ink-2")}>{first}</p>
        {rest.length > 0 &&
          (open ? (
            <RoleLines lines={rest} />
          ) : (
            <details className="mt-1">
              <summary className="w-fit cursor-pointer py-2 text-[15px] underline underline-offset-4">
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
