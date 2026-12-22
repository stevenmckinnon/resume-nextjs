import { WidthLine } from "@/components/measurements";
import { DATA } from "@/data/resume";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { GUTTER } from "./kit";

/** The tick marks across the top of the sheet: one every 8px, a long one every 80. */
const Ruler = () => (
  <div
    aria-hidden="true"
    className="border-rule h-6.5 border-b bg-[repeating-linear-gradient(90deg,var(--ink)_0_1px,transparent_1px_80px),repeating-linear-gradient(90deg,var(--rule)_0_1px,transparent_1px_8px)] bg-size-[100%_11px,100%_6px] bg-position-[0_100%] bg-no-repeat"
  />
);

/** The headline, what he does and cares about, and his portrait. */
export const Hero = () => {
  const closing = DATA.summary.split("\n\n").at(-1);

  return (
    <section aria-labelledby="hero-heading">
      <Ruler />
      <div className="grid @min-[640px]:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div
          className={cn(
            GUTTER,
            "flex flex-col justify-between gap-10 pt-17 pb-9 @min-[640px]:min-h-[min(74dvh,720px)] @min-[640px]:pt-20 @min-[640px]:pb-11",
          )}
        >
          <div className="relative">
            <WidthLine className="-top-7.5" />
            <h1
              id="hero-heading"
              data-measure="font-display"
              className="font-display text-[clamp(50px,15cqw,88px)]/[0.92] tracking-[-0.02em] text-balance @min-[640px]:text-[clamp(72px,11.6cqw,132px)]"
            >
              I build what other teams build with.
            </h1>
          </div>
          <div className="max-w-[46ch] space-y-3 text-lg/normal">
            <p data-measure="font-sans">
              Component libraries, developer tooling and AI tools.
            </p>
            <p className="text-ink-2">{closing}</p>
          </div>
        </div>
        <div
          data-measure="box"
          className="border-rule relative aspect-square overflow-hidden @min-[640px]:aspect-auto @min-[640px]:border-l"
        >
          <Image
            src="/me.jpg"
            alt="Steve McKinnon in sunglasses and a blue zip-neck, on a hill with a city and green fields behind."
            fill
            loading="eager"
            fetchPriority="high"
            // Beside the headline the slot is taller than it is wide, so the
            // 4:3 photo is drawn at the slot's height, 720px or so, and cut.
            sizes="(min-width: 640px) 960px, 134vw"
            className="object-cover object-[75%_50%]"
          />
        </div>
      </div>
    </section>
  );
};
