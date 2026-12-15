import { cn } from "@/lib/utils";
import type { WorkExperience } from "@/types/resume";

/** The page's column: one width for every section. */
export const Wrap = ({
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

export const HEADING =
  "font-display text-[clamp(36px,5vw,64px)]/[0.98] font-extrabold tracking-[-0.02em] text-balance";
export const KICKER = "text-ink-2 mt-3.5 max-w-[58ch]";
export const SECTION = "scroll-mt-6 pt-24";

/**
 * The room a raised card needs: its drawn border is three pixels outside its
 * box, so with this its border sits on the page's column, both sides. The
 * drop, six more to the right and below, is a shadow and hangs past the
 * column's edge as a shadow does; the margin below keeps it off what follows.
 */
export const LIFTED = "mt-[3px] mr-[3px] mb-[9px] ml-[3px]";

/**
 * A small label or a date: read as data, so in the code face. The pixel face
 * is kept for buttons, the wordmark and what the characters say.
 */
export const LABEL =
  "font-code text-xs font-medium tracking-[0.06em] uppercase";

export const ROW = "border-ink flex flex-wrap gap-x-8 gap-y-1 border-t-3 py-5";
/**
 * The label's column. Its text starts where the second of Day job's three
 * columns does: a third of the way across and 8px, after a 24px gap, while
 * they are equal (from 640px), and 92/277 of the way, the yard's proportions,
 * from 879px. The 32px taken off each is the row's gap.
 */
export const ROW_LABEL = cn(
  LABEL,
  "basis-full pt-1.5 leading-[1.6] min-[640px]:basis-[calc(33.333%-24px)] min-[879px]:basis-[calc(33.213%-32px)]",
);
export const ROW_TITLE =
  "font-display text-2xl/tight font-bold tracking-[-0.01em]";

/** "February 2024" as "Feb 2024". */
export const shortMonth = (value: string) =>
  value.replace(/^([A-Za-z]{3})[a-z]*/, "$1");

const bullets = (description: WorkExperience["description"]) =>
  Array.isArray(description) ? description : description ? [description] : [];

const RoleLines = ({ lines }: { lines: string[] }) => (
  <ul className="text-ink-2 marker:text-ink mt-3 list-[square] space-y-1.5 pl-5">
    {lines.map((line) => (
      <li key={line}>{line}</li>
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
      <p className={ROW_LABEL}>
        {shortMonth(role.start)} to {role.end ? shortMonth(role.end) : "now"}
      </p>
      <div className="min-w-0 flex-[1_1_320px]">
        <h3 className={ROW_TITLE}>
          {role.title}, {role.company}
        </h3>
        <p className="text-ink-2 mt-3">{first}</p>
        {rest.length > 0 &&
          (open ? (
            <RoleLines lines={rest} />
          ) : (
            <details className="mt-2">
              <summary
                className={cn(
                  LABEL,
                  "w-fit cursor-pointer py-1.5 leading-none underline underline-offset-[3px]",
                )}
              >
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
