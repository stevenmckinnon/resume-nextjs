"use client";

import { ProjectScene, type SceneHandle } from "@/components/project-scene";
import { LABEL, LINK } from "@/components/sections/kit";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/resume";
import Image from "next/image";
import { useRef } from "react";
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
  /**
   * The lead lies on its side where the column has room, the demo on the left
   * at two thirds of the width; the others stand up, picture on top.
   */
  lead?: boolean;
  className?: string;
};

const LEAD_SIZES = "(min-width: 1440px) 720px, (min-width: 1100px) 50vw, 92vw";
const SIZES =
  "(min-width: 1440px) 530px, (min-width: 1024px) 38vw, (min-width: 640px) 46vw, 92vw";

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
  lead,
  className,
}: ProductCardProps) {
  const scene = useRef<SceneHandle>(null);

  return (
    <article
      className={cn(
        "flex min-w-0 flex-col gap-4.5 p-5 @min-[640px]:p-[2.4cqw]",
        lead &&
          "@min-[900px]:grid @min-[900px]:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] @min-[900px]:items-end @min-[900px]:gap-7",
        className,
      )}
    >
      <div
        data-measure="box"
        className={cn(
          "bg-well relative overflow-hidden",
          // A demo's stage is drawn at 16:10. A still keeps the whole poster:
          // it is letterboxed rather than cropped, so no words are cut.
          project.scene ? "aspect-16/10" : "aspect-video",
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

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-baseline justify-between gap-4">
          <h3
            data-measure="font-display"
            className={cn(
              "font-display text-4xl/none",
              lead && "@min-[900px]:text-[clamp(48px,7cqw,76px)]/[0.95]",
            )}
          >
            <a
              href={project.website}
              {...external(project.website)}
              className="no-underline hover:underline hover:decoration-1 hover:underline-offset-4"
            >
              {project.name}
            </a>
          </h3>
          {project.scene && (
            <button
              type="button"
              data-needs-js
              onClick={() => scene.current?.replay()}
              // With reduced motion the scene never mounts, so there is nothing to replay.
              className={cn(
                LINK,
                "flex-none cursor-pointer py-2 text-[15px]/none motion-reduce:hidden",
              )}
            >
              Play it again
              <span className="sr-only">: the {project.name} demo</span>
            </button>
          )}
        </div>
        <p className="text-ink-2 mt-2.5">{project.description}</p>
        <p className={cn(LABEL, "mt-2")}>
          {tag},{" "}
          <a
            href={project.website}
            {...external(project.website)}
            className={cn(LINK, "text-ink")}
          >
            {project.linkLabel ?? "visit"}
            <span className="sr-only">: {project.name}</span>
          </a>
        </p>
        {project.install && (
          <div className="mt-auto pt-4">
            <CopyCommand command={project.install} />
          </div>
        )}
      </div>
    </article>
  );
}
