import type { PillarId } from "@/types/resume";

// Small line drawings on a 44 square, one stroke width throughout.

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
      <path d="M8 40V6M22 40V6M36 40V6M8 13h28M8 27h28M8 27l14-14M22 27l14-14" />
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
    "M12 12h20v20H12zM4 12h5M35 12h5M4 32h5M35 32h5M12 4v5M32 4v5M12 35v5M32 35v5M17 22h10M22 17v10",
  "stevemckinnon.co.uk":
    "M4 16h36v12H4zM10 16v5M16 16v7M22 16v5M28 16v7M34 16v5",
  CareerWealth: "M6 5v34h34M11 33l9-9 7 4 11-15M31 13h7v7",
};

export const ProjectDrawing = ({ name }: { name: string }) => (
  <Drawing>
    <path d={PROJECT_PATHS[name] ?? "M10 5h18l7 7v27H10zM28 5v7h7"} />
  </Drawing>
);
