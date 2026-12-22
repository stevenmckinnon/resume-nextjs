import { GUTTER, LINK } from "@/components/sections/kit";
import { DATA } from "@/data/resume";
import { cn } from "@/lib/utils";

// Read once, when the module loads at build time: a date read during render
// would make the page impossible to prerender. The footer is a server
// component, so the browser only ever sees the date in the HTML and there is
// nothing to mismatch.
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
      className={cn(GUTTER, "border-rule border-t pt-16 pb-9")}
    >
      <h2
        data-measure="font-display"
        className="font-display w-fit text-[clamp(48px,8cqw,88px)]/[0.95]"
      >
        Say hello
      </h2>
      <a
        href={`mailto:${email}`}
        className={cn(
          LINK,
          "mt-4 inline-block text-[clamp(18px,3cqw,28px)] wrap-anywhere",
        )}
      >
        {email}
      </a>
      <div className="mt-12 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
        <ul className="flex flex-wrap gap-x-6.5">
          <li>
            <a href="/api/cv" className={cn(LINK, "inline-block py-2")}>
              Download CV
            </a>
          </li>
          {[social.LinkedIn, social.GitHub].map(({ name, url }) => (
            <li key={name}>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(LINK, "inline-block py-2")}
              >
                {name}
              </a>
            </li>
          ))}
        </ul>
        <p className="text-ink-2 text-[15px]">
          Last built <time dateTime={BUILT_ISO}>{BUILT_ON}</time>
        </p>
      </div>
    </footer>
  );
};
