import { cn } from "@/lib/utils";

/**
 * The page's button: a hard-edged slab on a stepped shadow that it drops onto
 * when pressed, as on Bin Man's site. `hi` is the hi-vis one, for the one thing
 * a section most wants done. The 3px margin is the room its drawn border needs.
 */
export const pixelButton = (
  tone: "hi" | "plain" = "plain",
  className?: string,
) =>
  cn(
    "font-pixel shadow-lift active:shadow-px m-[3px] inline-flex min-h-12 cursor-pointer items-center justify-center gap-2.5 px-5 py-2.5 text-base/[1.1] no-underline transition-[translate,box-shadow] duration-75 ease-[steps(1)] active:translate-1.5 disabled:cursor-default disabled:opacity-60 motion-reduce:transition-none",
    tone === "hi"
      ? "bg-hivis text-on-hivis hover:bg-hivis-dim"
      : "bg-card text-ink hover:bg-paper-2",
    className,
  );
