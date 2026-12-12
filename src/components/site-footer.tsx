import { Actor } from "@/components/crew/actor";
import { pixelButton } from "@/components/crew/pixel-button";
import { DATA } from "@/data/resume";

const SOURCE = "https://github.com/stevenmckinnon/resume-nextjs";

/**
 * Where to find him, on every page. The email address is written out as well
 * as linked, because a mailto link does nothing on a machine with no mail
 * client set up.
 */
export const SiteFooter = () => {
  const { email, social } = DATA.contact;
  const endpoint = `${DATA.url.replace("https://", "")}/mcp`;

  return (
    <footer
      id="hello"
      className="bg-ink text-paper **:focus-visible:outline-hivis mt-[110px] scroll-mt-0 pt-18 pb-11"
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
          <Actor who="crab" mood="waving" className="w-45" />
        </div>

        <div className="mt-9 flex flex-wrap gap-4">
          <a
            href="/api/cv"
            className={pixelButton(
              "hi",
              "shadow-[0_0_0_3px_var(--paper)] active:shadow-[0_0_0_3px_var(--paper)]",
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
                "shadow-[0_0_0_3px_var(--paper)] active:shadow-[0_0_0_3px_var(--paper)]",
              )}
            >
              {name}
            </a>
          ))}
        </div>

        <p className="mt-13 border-t border-[#5d5f69] pt-4.5 text-[15px] text-[#c9cbd3]">
          {DATA.location.split(",")[0]}. Drawn at eight frames a second. The
          snail and the crab are the same sprites as in their apps. This site is
          also an MCP server, at{" "}
          <code className="font-code text-paper text-[13px]">{endpoint}</code>,
          and{" "}
          <a
            href={SOURCE}
            target="_blank"
            rel="noopener noreferrer"
            className="text-paper underline underline-offset-[3px]"
          >
            its source is public
          </a>
          .
        </p>
      </div>
    </footer>
  );
};
