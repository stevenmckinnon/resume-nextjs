import { pixelButton } from "@/components/crew/pixel-button";
import { DATA } from "@/data/resume";
import Link from "next/link";

const SECTIONS = [
  { href: "/#work", label: "Day job" },
  { href: "/#things", label: "Things I made" },
  { href: "/#before", label: "Before this" },
];

/**
 * The name, the three places worth jumping to, and the CV. On every page.
 * On a phone it is one row, the name and the CV: the section links wait for
 * room, from `sm` up. Sized so the row fits at 390px.
 */
export const SiteHeader = () => (
  <header className="mx-auto flex w-full max-w-[1160px] flex-wrap items-center justify-between gap-x-4 gap-y-2.5 px-6 py-4.5 sm:gap-x-6">
    <Link
      href="/"
      className="font-pixel text-base/none whitespace-nowrap no-underline sm:text-[22px]/none"
    >
      {DATA.name}
    </Link>
    <div className="flex items-center gap-x-5.5">
      <nav
        aria-label="Sections"
        className="hidden flex-wrap items-center gap-x-5.5 gap-y-1.5 font-semibold sm:flex"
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
      </nav>
      <a
        href="/api/cv"
        className={pixelButton(
          "hi",
          // Its drop is six pixels past its border: kept inside the page's margin.
          "mr-[9px] px-3.5 text-sm/[1.1] whitespace-nowrap sm:px-5 sm:text-base/[1.1]",
        )}
      >
        Download CV
      </a>
    </div>
  </header>
);
