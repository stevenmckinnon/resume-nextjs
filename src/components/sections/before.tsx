import { Actor } from "@/components/crew/actor";
import { DATA } from "@/data/resume";
import {
  HEADING,
  KICKER,
  Role,
  ROW,
  ROW_LABEL,
  ROW_TITLE,
  SECTION,
  Wrap,
} from "./kit";

const yearOf = (value: string) => value.match(/\d{4}/)?.[0] ?? value;

/** The earlier roles, the degree, and what it was all built with. */
export const Before = () => {
  const [opening, , closing] = DATA.summary.split("\n\n");
  const [, ...earlier] = DATA.work;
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

  return (
    <section id="before" aria-labelledby="before-heading" className={SECTION}>
      <Wrap>
        <h2 id="before-heading" className={HEADING}>
          Before this.
        </h2>
        <p className={KICKER}>
          {opening} {closing}
        </p>
        <div className="relative mt-9">
          {/* The crab, on the list's top rule with his clipboard, checking the
              old roles off. Out of the flow, so the list does not move for
              him, and left out on narrow screens where the text runs under
              him. He holds his still frame under reduced motion. */}
          <Actor
            who="crab"
            mood="clipboard"
            className="absolute right-4 bottom-full hidden w-[90px] md:block"
          />
          <ol className="border-ink border-b-3">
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
                  <p className="text-ink-2 mt-3">{education.school}.</p>
                </div>
              </li>
            ))}
            {/* What all of that was built with, said once and plainly. */}
            <li className={ROW}>
              <p className={ROW_LABEL}>Throughout</p>
              <div className="min-w-0 flex-[1_1_320px]">
                <h3 className={ROW_TITLE}>What I work in</h3>
                <dl className="text-ink-2 mt-3 space-y-1">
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
        </div>
      </Wrap>
    </section>
  );
};
