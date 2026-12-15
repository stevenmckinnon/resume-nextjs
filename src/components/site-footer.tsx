import { Actor } from "@/components/crew/actor";
import { pixelButton } from "@/components/crew/pixel-button";
import { DATA } from "@/data/resume";

// Read once, when the module loads at build time, as YEARS is in the fluff
// section: a date read during render would make the page impossible to
// prerender. The footer is a server component, so the browser only ever sees
// the date in the HTML and there is nothing to mismatch.
const BUILT = new Date();
const BUILT_ON = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Europe/London",
}).format(BUILT);
// The same day as a machine reads it: en-CA writes dates as 2026-12-15.
const BUILT_ISO = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/London",
}).format(BUILT);

/**
 * Where to find him, on every page. The email address is written out as well
 * as linked, because a mailto link does nothing on a machine with no mail
 * client set up.
 */
export const SiteFooter = () => {
  const { email, social } = DATA.contact;

  return (
    <footer
      id="hello"
      className="bg-well text-on-well **:focus-visible:outline-hivis evening:shadow-[0_-3px_0_0_var(--rule)] mt-[110px] scroll-mt-0 pt-18 pb-11"
    >
      <div className="mx-auto w-full max-w-[1160px] px-6">
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-7">
          <div>
            <h2 className="font-display text-[clamp(36px,5vw,64px)]/[0.98] font-extrabold tracking-[-0.03em]">
              Say hello.
            </h2>
            <a
              href={`mailto:${email}`}
              className="font-display mt-5 inline-block text-[clamp(20px,3vw,34px)]/tight font-semibold wrap-anywhere underline decoration-2 underline-offset-[5px]"
            >
              {email}
            </a>
          </div>
          {/* His canvas keeps three cells either side of him for his outline and
              his claws; the negative margin puts his claw on the column's edge. */}
          <Actor who="crab" mood="waving" className="-mr-2 w-45" />
        </div>

        <div className="mt-9 flex flex-wrap gap-4">
          <a
            href="/api/cv"
            className={pixelButton(
              "hi",
              // Important, or the button's own dark border wins and is lost on the well.
              "shadow-[0_0_0_3px_var(--on-well)]! active:shadow-[0_0_0_3px_var(--on-well)]!",
            )}
          >
            Download CV
          </a>
          {[social.LinkedIn, social.GitHub].map(({ name, url }) => (
            <a
              key={name}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className={pixelButton(
                "plain",
                // Important, or the button's own dark border wins and is lost on the well.
                "shadow-[0_0_0_3px_var(--on-well)]! active:shadow-[0_0_0_3px_var(--on-well)]!",
              )}
            >
              {name}
            </a>
          ))}
        </div>

        <div className="border-on-well/25 mt-13 flex flex-wrap items-end justify-between gap-x-8 gap-y-5 border-t pt-4.5">
          <p className="text-on-well/75 text-[15px]">
            {DATA.location.split(",")[0]}. Drawn at eight frames a second.
          </p>
          {/* The snail signs it off, dated the day the site was built. */}
          <div className="flex items-end gap-3">
            <Actor who="snail" mood="pleased" className="w-[88px]" />
            <p className="border-stamp text-stamp bg-card font-code rotate-[-7deg] border-3 px-3 py-1.5 text-[15px]/tight font-semibold tracking-[0.08em] uppercase">
              Signed off <time dateTime={BUILT_ISO}>{BUILT_ON}</time>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};
