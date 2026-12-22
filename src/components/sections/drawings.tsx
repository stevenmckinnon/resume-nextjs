import type { PillarId } from "@/types/resume";

// Small line drawings on a 44 square, one stroke width throughout. Each starts
// at 6 across, so they all share a left edge.

const Drawing = ({ children }: { children: React.ReactNode }) => (
  <svg
    viewBox="0 0 44 44"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.3"
    strokeLinejoin="round"
    aria-hidden="true"
    // The drawings start a little inside their square: this puts them on the
    // same edge as the text under them.
    className="-ml-1.5 size-13 flex-none"
  >
    {children}
  </svg>
);

/** Blocks that fit together, a scaffold, and a speech bubble. */
export const PILLAR_DRAWINGS: Record<PillarId, React.ReactNode> = {
  "component-libraries": (
    <Drawing>
      <path d="M6 24h14v14H6zM24 24h14v14H24zM15 6h14v14H15z" />
    </Drawing>
  ),
  "developer-tooling": (
    <Drawing>
      <path d="M6 40V6M20 40V6M34 40V6M6 13h28M6 27h28M6 27l14-14M20 27l14-14" />
    </Drawing>
  ),
  ai: (
    <Drawing>
      <path d="M6 8h32v22H20l-8 8v-8H6zM15 18.2v1.6M22 18.2v1.6M29 18.2v1.6" />
    </Drawing>
  ),
};

/** By the project's name. One without a drawing gets the plain sheet. */
const PROJECT_PATHS: Record<string, string> = {
  "Log Dumper": "M6 9h32v26H6zM6 16h32M11 22h12M11 26h18M11 30h8",
  "xray.":
    "M12 12h20v20H12zM6 12h4M34 12h4M6 32h4M34 32h4M12 6v4M32 6v4M12 34v4M32 34v4M17 22h10M22 17v10",
  "stevemckinnon.co.uk":
    "M6 16h32v12H6zM11 16v5M16.5 16v7M22 16v5M27.5 16v7M33 16v5",
  CareerWealth: "M6 5v34h32M11 33l9-9 7 4 11-15M31 13h7v7",
};

export const ProjectDrawing = ({ name }: { name: string }) => (
  <Drawing>
    <path d={PROJECT_PATHS[name] ?? "M10 5h18l7 7v27H10zM28 5v7h7"} />
  </Drawing>
);
