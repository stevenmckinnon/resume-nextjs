"use client";

import { ProjectScene, type SceneHandle } from "@/components/project-scene";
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
    | "imageFocus"
    | "scene"
    | "install"
  >;
  /** The small label: which line of work this is, or where it runs. */
  tag: string;
  /** Whoever the product belongs to sits on top of its card. */
  sitter?: "snail" | "crab";
  /** A card on its side, picture left. `row` says from which width. */
  row?: "md" | "lg";
  className?: string;
};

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
  row,
  className,
}: ProductCardProps) {
  const scene = useRef<SceneHandle>(null);

  return (
    <article
      className={cn(
        "bg-card shadow-lift relative flex min-w-0 flex-col",
        row === "md" && "min-[800px]:flex-row",
        row === "lg" && "min-[1140px]:flex-row",
        // One to a row, a card with somebody sitting on it needs room above for them.
        sitter && "max-[799px]:not-first:mt-13",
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
          "bg-ink border-ink relative aspect-16/10 flex-none overflow-hidden border-b-3",
          row === "md" &&
            "min-[800px]:aspect-auto min-[800px]:min-h-[250px] min-[800px]:w-[46%] min-[800px]:border-r-3 min-[800px]:border-b-0",
          row === "lg" &&
            "min-[1140px]:aspect-auto min-[1140px]:min-h-[250px] min-[1140px]:w-[46%] min-[1140px]:border-r-3 min-[1140px]:border-b-0",
        )}
      >
        {project.image && (
          <Image
            src={project.image}
            alt={project.imageAlt ?? ""}
            fill
            sizes="(min-width: 1140px) 370px, (min-width: 800px) 46vw, 92vw"
            className="object-cover"
            style={{ objectPosition: project.imageFocus ?? "top" }}
          />
        )}
        {project.scene && (
          <ProjectScene ref={scene} scene={project.scene} autoplay />
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2.5 px-5.5 pt-5 pb-5.5">
        <div className="flex min-h-7 items-center justify-between gap-3">
          <span className="bg-paper-2 font-pixel shadow-px-2 px-2 py-1.5 text-xs/none">
            {tag}
          </span>
          {project.scene && (
            <button
              type="button"
              data-needs-js
              onClick={() => scene.current?.replay()}
              // With reduced motion the scene never mounts, so there is nothing to replay.
              className="font-pixel hover:text-stamp cursor-pointer px-0.5 py-2 text-xs/none underline underline-offset-[3px] motion-reduce:hidden"
            >
              Play it again
              <span className="sr-only">: the {project.name} demo</span>
            </button>
          )}
        </div>
        <h3 className="font-display text-3xl/[1.05] font-extrabold tracking-[-0.02em]">
          <a
            href={project.website}
            {...external(project.website)}
            className="underline decoration-2 underline-offset-[5px]"
          >
            {project.name}
          </a>
        </h3>
        <p>{project.description}</p>
        <div className="mt-auto pt-1">
          {project.install ? (
            <CopyCommand command={project.install} />
          ) : (
            <a
              href={project.website}
              {...external(project.website)}
              className="bg-card font-pixel shadow-lift-2 hover:bg-hivis active:shadow-px-2 inline-block px-3.5 py-3 text-[13px]/none no-underline transition-[translate,box-shadow] duration-75 ease-[steps(2)] active:translate-[3px] motion-reduce:transition-none"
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
