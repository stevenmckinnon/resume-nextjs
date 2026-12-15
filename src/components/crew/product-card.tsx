"use client";

import { ProjectScene, type SceneHandle } from "@/components/project-scene";
import { LIFTED } from "@/components/sections/kit";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/resume";
import Image from "next/image";
import { useRef } from "react";
import { Actor } from "./actor";
import { CopyCommand } from "./copy-command";

type ProductCardProps = {
  project: Pick<
    Project,
    | "name"
    | "description"
    | "website"
    | "linkLabel"
    | "image"
    | "imageAlt"
    | "scene"
    | "install"
  >;
  /** The small label: what the thing is, a Mac app or a web app. */
  tag: string;
  /** Whoever the product belongs to sits on top of its card. */
  sitter?: "snail" | "crab";
  /**
   * The lead lies on its side from 900px, the demo on the left at three fifths
   * of the width; the others stand up, picture on top.
   */
  lead?: boolean;
  className?: string;
};

const LEAD_SIZES = "(min-width: 1160px) 670px, (min-width: 900px) 58vw, 92vw";
const SIZES = "(min-width: 1160px) 550px, (min-width: 800px) 46vw, 92vw";

const external = (href: string) =>
  href.startsWith("/") ? {} : { target: "_blank", rel: "noopener noreferrer" };

/**
 * One thing Steve made. The three Mac apps play their own demo where the
 * picture is and carry the command that installs them; the others are a
 * picture and a way in.
 */
export function ProductCard({
  project,
  tag,
  sitter,
  lead,
  className,
}: ProductCardProps) {
  const scene = useRef<SceneHandle>(null);

  return (
    <article
      className={cn(
        "bg-card shadow-lift @container relative flex min-w-0 flex-col",
        LIFTED,
        lead && "min-[900px]:flex-row",
        // One to a row, a card with somebody sitting on it needs room above for them.
        sitter && !lead && "max-[799px]:mt-24",
        className,
      )}
    >
      {sitter === "snail" && (
        <Actor
          who="snail"
          mood="looking"
          className="pointer-events-none absolute right-5.5 bottom-full w-[110px]"
        />
      )}
      {sitter === "crab" && (
        <Actor
          who="crab"
          mood="whistling"
          className="pointer-events-none absolute right-5.5 bottom-full w-[150px]"
        />
      )}

      <div
        className={cn(
          "bg-well border-edge relative flex-none overflow-hidden border-b-3",
          // A demo's stage is drawn at 16:10. A still keeps the whole poster:
          // it is letterboxed rather than cropped, so no words are cut.
          project.scene ? "aspect-16/10" : "aspect-video",
          lead &&
            "min-[900px]:w-[60%] min-[900px]:self-center min-[900px]:border-r-3 min-[900px]:border-b-0",
        )}
      >
        {project.image && (
          <Image
            src={project.image}
            alt={project.imageAlt ?? ""}
            fill
            sizes={lead ? LEAD_SIZES : SIZES}
            className={project.scene ? "object-cover" : "object-contain"}
          />
        )}
        {project.scene && (
          <ProjectScene ref={scene} scene={project.scene} autoplay />
        )}
      </div>

      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col gap-2.5 px-4 pt-4 pb-4.5 sm:px-5 sm:pb-5",
          lead &&
            "min-[900px]:justify-center min-[900px]:gap-3.5 min-[900px]:p-8",
        )}
      >
        <div className="flex flex-wrap items-center gap-3">
          <h3
            className={cn(
              "font-display text-3xl/[1.05] font-extrabold tracking-[-0.02em]",
              lead && "min-[900px]:text-5xl/[1]",
            )}
          >
            <a
              href={project.website}
              {...external(project.website)}
              className="underline decoration-2 underline-offset-[5px]"
            >
              {project.name}
            </a>
          </h3>
          <span className="bg-paper-2 font-code shadow-px-2 m-[2px] px-2 py-1.5 text-xs/none font-medium tracking-[0.06em] uppercase">
            {tag}
          </span>
          {project.scene && (
            <button
              type="button"
              data-needs-js
              onClick={() => scene.current?.replay()}
              // With reduced motion the scene never mounts, so there is nothing to replay.
              className="font-code hover:text-stamp ml-auto cursor-pointer py-2 pl-0.5 text-xs/none font-medium tracking-[0.06em] uppercase underline underline-offset-[3px] motion-reduce:hidden"
            >
              {/* Short in a narrow card, so it stays on the name's line. */}
              <span className="@min-[480px]:hidden">Replay</span>
              <span className="@max-[479.9px]:hidden">Play it again</span>
              <span className="sr-only">: the {project.name} demo</span>
            </button>
          )}
        </div>
        <p
          className={cn(
            "text-[15px]/[1.5] sm:text-base",
            // A named breakpoint, so it lands after `sm:` in the CSS.
            lead && "lg:text-lg",
          )}
        >
          {project.description}
        </p>
        <div className={cn("pt-1", lead ? "min-[900px]:pt-3" : "mt-auto")}>
          {project.install ? (
            <>
              <CopyCommand command={project.install} />
              {lead && (
                <a
                  href={project.website}
                  {...external(project.website)}
                  className="font-code hover:text-stamp mt-4 hidden py-1 text-xs/none font-medium tracking-[0.06em] uppercase underline underline-offset-[3px] min-[900px]:inline-block"
                >
                  {project.linkLabel ?? "Visit"}
                  <span className="sr-only">: {project.name}</span>
                </a>
              )}
            </>
          ) : (
            <a
              href={project.website}
              {...external(project.website)}
              className="bg-card font-pixel shadow-lift-2 hover:bg-hivis hover:text-on-hivis active:shadow-px-2 m-[2px] inline-block px-3.5 py-3 text-[13px]/none no-underline transition-[translate,box-shadow] duration-75 ease-[steps(2)] active:translate-[3px] motion-reduce:transition-none"
            >
              {project.linkLabel ?? "Visit"}
              <span className="sr-only">: {project.name}</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
