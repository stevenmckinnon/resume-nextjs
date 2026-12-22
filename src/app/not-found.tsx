import { GUTTER, HEADING, button } from "@/components/sections/kit";
import { cn } from "@/lib/utils";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
};

/** The wrong turning: what happened, and two ways back. */
export default function NotFound() {
  return (
    <div
      className={cn(GUTTER, "flex min-h-[64dvh] flex-col justify-center py-16")}
    >
      <p className="text-ink-2">404</p>
      <h1
        data-measure="font-display"
        className={cn(HEADING, "mt-3 text-[clamp(48px,10cqw,104px)]/[0.95]")}
      >
        There is nothing here to measure.
      </h1>
      <p className="text-ink-2 mt-5 max-w-[46ch] text-lg">
        The link you followed is wrong, or the page has moved.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className={button("solid")}>
          Go to the home page
        </Link>
        <Link href="/#things" className={button()}>
          See what I made
        </Link>
      </div>
    </div>
  );
}
