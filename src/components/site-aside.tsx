import { DATA } from "@/data/resume";
import Link from "next/link";
import { Measurements } from "./measurements";

const SECTIONS = [
  { href: "/#work", label: "Day job" },
  { href: "/#things", label: "Things I made" },
  { href: "/#before", label: "Before this" },
  { href: "#hello", label: "Say hello" },
];

/**
 * Who he is, the places worth jumping to, the CV, and the button that shows
 * the page's measurements. On every page: a fixed column beside it from `lg`,
 * the top of it under that.
 */
export const SiteAside = () => {
  const [role] = DATA.work;
  const [first, ...rest] = DATA.name.split(" ");

  return (
    <header className="border-rule flex flex-col gap-4 border-b px-5 pt-6 pb-7 sm:px-[5vw] lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:border-r lg:border-b-0 lg:px-6.5">
      <Link
        href="/"
        className="font-display w-fit text-[40px]/[0.95] no-underline"
      >
        {first} <br className="max-lg:hidden" />
        {rest.join(" ")}
      </Link>
      <p className="text-ink-2 max-w-[40ch] text-[15px]/normal">
        {role.title} at {role.company}. {DATA.location}.
      </p>
      <nav
        aria-label="Sections"
        className="mt-2 grid grid-cols-2 gap-x-5 lg:grid-cols-1"
      >
        {SECTIONS.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className="border-rule flex min-h-11 items-center justify-between border-t no-underline nth-last-[-n+2]:border-b hover:underline hover:underline-offset-4 lg:nth-last-2:border-b-0"
          >
            {label}
            <span aria-hidden="true">↓</span>
          </Link>
        ))}
      </nav>
      <a
        href="/api/cv"
        className="bg-ink text-paper hover:bg-ink-2 mt-1 flex min-h-11 items-center justify-center px-4 font-medium no-underline"
      >
        Download CV
      </a>
      <Measurements className="lg:mt-auto" />
    </header>
  );
};
