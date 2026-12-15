import { Actor } from "@/components/crew/actor";
import { pixelButton } from "@/components/crew/pixel-button";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
};

/**
 * The wrong turning. The crab has the clipboard out because he has been
 * through the bins for it, which is the joke and also the only decoration:
 * the words say everything on their own.
 */
export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[72dvh] w-full max-w-[1160px] flex-col justify-center px-6 pt-16">
      <div className="flex flex-wrap items-end gap-x-14 gap-y-9">
        <div className="max-w-[640px] min-w-0">
          <p>
            <span className="bg-hivis text-on-hivis font-pixel shadow-px-2 inline-block px-2.5 py-2 text-sm/none">
              404
            </span>
          </p>
          <h1 className="font-display mt-6 text-[clamp(40px,7vw,88px)]/[0.94] font-extrabold tracking-[-0.035em] text-balance">
            This page went out with the bins.
          </h1>
          <p className="text-ink-2 mt-5 max-w-[46ch] text-lg">
            Or it was never here. The crab has been through all three and
            it&apos;s not in any of them, so the link you followed is wrong or
            the page has moved.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/" className={pixelButton("hi")}>
              Back to the street
            </Link>
            <Link href="/#things" className={pixelButton("plain")}>
              See what I made
            </Link>
          </div>
        </div>
        <Actor who="crab" mood="clipboard" className="w-55 max-sm:w-40" />
      </div>
    </div>
  );
}
