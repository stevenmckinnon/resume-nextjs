import { DATA } from "@/data/resume";
import { cn } from "@/lib/utils";
import { LABEL, Role, ROW, ROW_TITLE, SECTION, Title } from "./kit";

const yearOf = (value: string) => value.match(/\d{4}/)?.[0] ?? value;

/** The earlier roles, the degree, and what it was all built with. */
export const Before = () => {
  const [opening] = DATA.summary.split("\n\n");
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
      {/* The summary's last paragraph is in the hero. */}
      <Title id="before-heading" kicker={opening}>
        Before this
      </Title>
      <ol>
        {earlier.map((role) => (
          <Role key={`${role.company}-${role.start}`} role={role} />
        ))}
        {DATA.education.map((education) => (
          <li key={education.school} className={ROW}>
            <p className={cn(LABEL, "pt-1.5")}>
              {yearOf(education.start)} to {yearOf(education.end)}
            </p>
            <h3 className={ROW_TITLE}>{education.degree}</h3>
            <p className="text-ink-2">{education.school}.</p>
          </li>
        ))}
        {/* What all of that was built with, said once and plainly. */}
        <li className={ROW}>
          <p className={cn(LABEL, "pt-1.5")}>Throughout</p>
          <h3 className={ROW_TITLE}>What I work in</h3>
          <dl className="text-ink-2 space-y-1">
            {skillGroups.map(([group, names]) => (
              <div key={group}>
                <dt className="text-ink inline font-medium">{group}: </dt>
                <dd className="inline">{names.join(", ")}.</dd>
              </div>
            ))}
          </dl>
        </li>
      </ol>
    </section>
  );
};
