import { Actor } from "@/components/crew/actor";
import { DATA } from "@/data/resume";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { HEADING, LIFTED, SECTION, Wrap } from "./kit";

/** The other job: a broadcast camera at the wrestling. */
export const Evenings = () => {
  const camera = DATA.otherWork.filter(
    (job) => job.title === "Camera Operator",
  );
  const cameraLine = camera[0]?.description;
  // "Live, no second take, ..." is the part worth saying large.
  const [, live] =
    typeof cameraLine === "string"
      ? (cameraLine.match(/^[^.]+\.\s*(.+)$/) ?? [])
      : [];

  return (
    // At night (data-scene="evenings" on <html>) the page wrapper's flex order
    // brings this up to just under the hero, and the photograph goes the full
    // width of the page with the line over it. By day it is a card near the
    // bottom. The same elements either way, laid out by CSS, so nothing is
    // rendered differently and the server's page is the day's.
    <section
      id="evenings"
      aria-labelledby="evenings-heading"
      className={cn(SECTION, "evening:-order-1")}
    >
      <Wrap>
        <h2 id="evenings-heading" className={HEADING}>
          Evenings and weekends.
        </h2>
      </Wrap>
      <div className="evening:max-w-none evening:px-0 mx-auto mt-11 w-full max-w-[1160px] px-6">
        <div
          className={cn(
            LIFTED,
            "bg-night text-on-well shadow-lift evening:m-0 evening:shadow-[0_-3px_0_0_var(--rule),0_3px_0_0_var(--rule)] relative flex flex-wrap items-stretch",
          )}
        >
          <div className="evening:absolute evening:inset-0 evening:min-h-0 evening:after:absolute evening:after:inset-0 evening:after:bg-linear-to-t evening:after:from-night evening:after:from-15% evening:after:via-night/70 evening:after:via-45% evening:after:to-night/10 min-[900px]:evening:after:bg-linear-to-r min-[900px]:evening:after:from-25% min-[900px]:evening:after:via-55% relative min-h-[320px] min-w-0 flex-[1_1_380px] sm:min-h-[460px]">
            <Image
              src="/wr-camera.jpg"
              alt="Looking past a broadcast camera into a full arena, a wrestling ring lit below."
              fill
              // Full width at night, half the card by day.
              sizes="(min-width: 1160px) 1160px, 100vw"
              className="object-cover object-[50%_60%]"
            />
          </div>
          <div className="evening:relative evening:z-1 evening:mx-auto evening:min-h-[min(88svh,820px)] evening:w-full evening:max-w-[1160px] evening:flex-none evening:justify-end evening:gap-10 evening:px-6 evening:pt-40 evening:pb-14 flex min-w-0 flex-[1_1_340px] flex-col justify-between gap-7 px-9 py-10">
            <p className="font-display evening:max-w-[15ch] evening:text-[clamp(44px,7.4vw,104px)]/[0.94] evening:text-balance text-[clamp(34px,4.4vw,60px)]/[0.98] font-extrabold tracking-[-0.03em]">
              {live ?? "Live, no second take."}
            </p>
            <div className="evening:max-w-[640px] evening:justify-start evening:gap-10 flex items-end justify-between gap-5">
              <p className="evening:text-xl/[1.45] max-w-[26ch]">
                I&apos;m a broadcast camera operator for{" "}
                {camera
                  .map((job) => job.shortName ?? job.company)
                  .join(" and ")}
                .
              </p>
              <Actor
                who="steve"
                mood="camera"
                className="w-[110px] flex-none"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
