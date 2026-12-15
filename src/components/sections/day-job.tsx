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
        {/* One column on a phone, three from there. Once the yard above is
            side by side (879px: its container at 831px, and the page's
            margins) the three take its columns, so each sits under a figure.
            Both breakpoints in pixels: Tailwind cannot put a rem one and a
            pixel one in order, and the later must win. Side by side each
            rule stops 8px short of the next column, as the shelves over them
            do, and the text 40px short. */}
        <div className="mt-14 grid gap-y-9 min-[640px]:grid-cols-3 min-[640px]:gap-x-6 min-[879px]:grid-cols-[92fr_104fr_81fr] min-[879px]:gap-x-0">
          {[...DATA.pillars].reverse().map((pillar) => (
            <div
              key={pillar.id}
              className="min-[879px]:not-last:pr-2 min-[879px]:not-last:[&>p]:pr-8"
            >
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
        <div className="border-ink mt-14 border-b-3 pb-9">
          <Role role={current} open as="div" />
        </div>
      </Wrap>
    </section>
  );
};
