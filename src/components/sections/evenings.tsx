import { DATA } from "@/data/resume";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { GUTTER, SECTION } from "./kit";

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
    <section
      id="evenings"
      aria-labelledby="evenings-heading"
      className={cn(SECTION, "grid @min-[640px]:grid-cols-2")}
    >
      <div
        data-measure="box"
        className="relative aspect-4/5 @min-[640px]:aspect-5/6"
      >
        <Image
          src="/wr-camera.jpg"
          alt="Looking past a broadcast camera into a full arena, a wrestling ring lit below."
          fill
          sizes="(min-width: 1440px) 576px, (min-width: 1024px) 40vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover object-[50%_70%]"
        />
      </div>
      <div className={cn(GUTTER, "self-end pt-8 pb-11")}>
        <h2 id="evenings-heading" className="text-ink-2">
          Evenings and weekends
        </h2>
        <p
          data-measure="font-display"
          className="font-display mt-3 text-[clamp(34px,5cqw,54px)]/none text-balance"
        >
          {live ?? "Live, no second take."}
        </p>
        <p className="mt-5 max-w-[34ch]">
          I&apos;m a broadcast camera operator for{" "}
          {camera.map((job) => job.shortName ?? job.company).join(" and ")}.
        </p>
      </div>
    </section>
  );
};
