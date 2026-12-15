import { DATA } from "@/data/resume";
import { cn } from "@/lib/utils";
import { Yard } from "@/components/crew/yard";
import { HEADING, KICKER, LABEL, Role, SECTION, Wrap } from "./kit";

/**
 * One of DATA.highlights, found by its figure, to go under the part of the
 * drawing it is about: the yard has the eight, the street the twenty, the
 * sheds the ten.
 */
const figure = (value: string) => {
  const found = DATA.highlights.find((each) => each.value === value);
  if (!found) throw new Error(`The day job's drawing has no figure ${value}`);
  return found;
};

/** The work drawn with its figures, the three lines of work, and the role he is in now. */
export const DayJob = () => {
  const [current] = DATA.work;

  return (
    <section id="work" aria-labelledby="work-heading" className={SECTION}>
      <Wrap>
        <h2 id="work-heading" className={HEADING}>
          What&apos;s left is true.
        </h2>
        <p className={KICKER}>
          The day job is behind a firewall and there are no screenshots of it,
          so I drew it.
        </p>
        <Yard
          figures={{
            yard: figure("8"),
            street: figure("20+"),
            sheds: figure("10+"),
          }}
        />
        {/* Listed AI first in the data; here in the order the headline says them. */}
        <div className="mt-14 grid grid-cols-[repeat(auto-fit,minmax(min(100%,280px),1fr))] gap-x-10 gap-y-3">
          {[...DATA.pillars].reverse().map((pillar) => (
            <div key={pillar.id}>
              <h3
                className={cn(
                  LABEL,
                  "border-ink mb-3 border-b-3 pb-2.5 leading-tight",
                )}
              >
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
  );
};
