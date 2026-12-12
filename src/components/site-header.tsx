import { pixelButton } from "@/components/crew/pixel-button";
import { DATA } from "@/data/resume";
import Link from "next/link";

const SECTIONS = [
  { href: "/#work", label: "Day job" },
  { href: "/#things", label: "Things I made" },
  { href: "/#before", label: "Before this" },
];

/** The name, the three places worth jumping to, and the CV. On every page. */
export const SiteHeader = () => (
  <header className="mx-auto flex w-full max-w-[1160px] flex-wrap items-center justify-between gap-x-6 gap-y-2.5 px-6 py-4.5">
    <Link href="/" className="font-pixel text-[22px]/none no-underline">
      {DATA.name}
    </Link>
    <nav
      aria-label="Sections"
      className="flex flex-wrap items-center gap-x-5.5 gap-y-1.5 font-semibold"
    >
      {SECTIONS.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          className="py-1.5 no-underline hover:underline"
        >
          {label}
        </Link>
      ))}
      <a href="/api/cv" className={pixelButton("hi")}>
        Download CV
      </a>
    </nav>
  </header>
);
