import { DATA } from "@/data/resume";
import { cn } from "@/lib/utils";
import { PILLAR_DRAWINGS } from "./drawings";
import { Role, SECTION, Title } from "./kit";

const CELL = "border-rule px-5 py-6.5 @min-[640px]:px-[2.4cqw]";

/** The three figures, the three lines of work, and the role he is in now. */
export const DayJob = () => {
  const [current] = DATA.work;

  return (
    <section id="work" aria-labelledby="work-heading" className={SECTION}>
      <Title id="work-heading">The day job</Title>
      <dl className="border-rule grid grid-cols-3 border-t">
        {DATA.highlights.map(({ value, label }) => (
          <div
            key={label}
            className={cn(
              CELL,
              "flex flex-col not-first:border-l max-sm:pr-2 max-sm:not-first:pl-3.5",
            )}
          >
            <dt className="mt-2.5 text-sm/snug @min-[640px]:text-base/snug">
              {label}
            </dt>
            <dd
              data-measure="font-display"
              className="font-display order-first w-fit text-[clamp(52px,9.5cqw,104px)]/[0.9]"
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>
      {/* Listed AI first in the data; here in the order the headline says them. */}
      <div className="border-rule grid border-t @min-[640px]:grid-cols-3">
        {[...DATA.pillars].reverse().map((pillar) => (
          <div
            key={pillar.id}
            className={cn(
              CELL,
              "not-first:border-t @min-[640px]:not-first:border-t-0 @min-[640px]:not-first:border-l",
            )}
          >
            {PILLAR_DRAWINGS[pillar.id]}
            <h3
              data-measure="font-display"
              className="font-display mt-4.5 mb-2 w-fit text-[28px]/[1.1]"
            >
              {pillar.name}
            </h3>
            <p className="text-ink-2">{pillar.atWork}</p>
          </div>
        ))}
      </div>
      {/* The role he is in now, in full. The earlier ones are further down. */}
      <Role role={current} open as="div" />
    </section>
  );
};
