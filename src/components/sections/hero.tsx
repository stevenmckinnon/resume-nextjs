import { Fluff, type DraftPiece } from "@/components/crew/fluff";
import { pixelButton } from "@/components/crew/pixel-button";
import { DATA } from "@/data/resume";
import { calculateYearsOfExperience } from "@/lib/utils";

const WORDS = [
  "no",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
  "twenty",
];
const inWords = (count: number) => WORDS[count] ?? String(count);

// Counted when the module loads, as the summary in resume.tsx is: a date read
// during render would make the page impossible to prerender.
const YEARS = calculateYearsOfExperience("2014-06-30");

/**
 * The headline's first draft, the way CV sentences get written. The words
 * that are not fluff are the headline, word for word; each lump of fluff can
 * go, in order, and leave a sentence standing.
 */
export const HERO_DRAFT: DraftPiece[] = [
  { text: "As a passionate, results-driven thought leader, ", fluff: true },
  { text: "I " },
  { text: "leverage synergies to ", fluff: true },
  { text: "build what other teams build with" },
  { text: ", wearing many hats", fluff: true },
  { text: " in a fast-paced environment", fluff: true },
  { text: `, with ${inWords(YEARS)} years of proven impact`, fluff: true },
  { text: "." },
];

/** The headline, who he is in a sentence, and the street. */
export const Hero = () => {
  const [current] = DATA.work;
  const find = (name: string) =>
    DATA.projects.find((project) => project.name === name);

  return (
    // First whatever the scene: at night the Evenings section is ordered up
    // to just under it (see evenings.tsx).
    <section aria-labelledby="hero-heading" className="order-first pt-12">
      <Fluff
        draft={HERO_DRAFT}
        snag={{ label: "Snag", href: find("Snag")?.website ?? "#things" }}
        binMan={{
          label: "Bin Man",
          href: find("Bin Man")?.website ?? "#things",
        }}
      >
        <p className="text-xl/[1.45]">
          I&apos;m Steve, a {current.title} at {current.company}. Component
          libraries, developer tooling and AI tools. The snail and the crab are
          mine too.
        </p>
        {/* The two grow to fill their row, so stacked, where the column is
            too narrow for both, they are the same width. */}
        <div className="mt-5.5 flex max-w-[440px] flex-wrap gap-3.5">
          <a href="#hello" className={pixelButton("hi", "flex-auto")}>
            Say hello
          </a>
          <a href="#things" className={pixelButton("plain", "flex-auto")}>
            See what I made
          </a>
        </div>
      </Fluff>
    </section>
  );
};
