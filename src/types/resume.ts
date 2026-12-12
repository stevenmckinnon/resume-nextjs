import { IconProps } from "@/components/icons";
import {
  SiNextdotjs,
  SiReact,
  SiJavascript,
  SiTypescript,
  SiTailwindcss,
  SiBetterauth,
  SiCloudinary,
  SiPostgresql,
  SiVercel,
  SiShadcnui,
  SiClaude,
  SiSupabase,
  SiSwift,
  SiSqlite,
} from "@icons-pack/react-simple-icons";

import type { JSX } from "react";

export const iconMap = {
  nextjs: SiNextdotjs,
  react: SiReact,
  javascript: SiJavascript,
  typescript: SiTypescript,
  tailwindcss: SiTailwindcss,
  betterauth: SiBetterauth,
  cloudinary: SiCloudinary,
  postgresql: SiPostgresql,
  vercel: SiVercel,
  shadcn: SiShadcnui,
  claude: SiClaude,
  supabase: SiSupabase,
  swift: SiSwift,
  swiftui: SiSwift,
  sqlite: SiSqlite,
} as const;

export type SocialLink = {
  name: string;
  url: string;
  icon: React.ComponentType<IconProps>; // Use React.ComponentType for icon components
  navbar?: boolean;
};

export type Contact = {
  email: string;
  social: {
    [key: string]: SocialLink; // Index signature for dynamic social media keys
  };
};

export type WorkExperience = {
  company: string;
  /** Used where the full name will not fit, such as a timeline clip. */
  shortName?: string;
  href: string;
  badges?: string[]; // Or a more specific badge type if needed
  location?: string;
  title: string;
  logoUrl: string;
  start: string;
  end?: string; // Optional end date
  description?: string | string[];
  defaultExpanded?: boolean;
};

export type EducationItem = {
  school: string;
  href: string;
  degree: string;
  logoUrl: string;
  start: string;
  end: string;
  defaultExpanded: boolean;
};

export type ProjectLink = {
  type: string;
  href: string;
  icon: JSX.Element; // Use JSX.Element for the actual icon JSX
};

export type Skill = {
  name: string;
  group: string;
};

/** A figure worth stating large. Only ever taken from the CV. */
export type Highlight = {
  value: string;
  label: string;
};

/**
 * The expanded view of a project, shown in a dialog rather than on its own
 * route. A side project is worth a few paragraphs, and a full page navigation
 * for a few paragraphs reads as an empty page however well it animates.
 *
 * Every field is optional. The dialog is worth opening without any of them,
 * because it shows the screenshot at a size where it can actually be read,
 * and each block renders only when its content exists — so a half-written
 * entry is a shorter dialog, not one full of empty headings.
 */
export type ProjectDetails = {
  /** One sentence under the title. The reason to keep reading. */
  standfirst?: string;
  /** e.g. "2025". Shown in the meta row. */
  year?: string;
  /** e.g. "Design and build". Shown in the meta row. */
  role?: string;
  /** Ordered prose. Heading plus one or more paragraphs. */
  sections?: { heading: string; body: string[] }[];
};

export type PillarId = "ai" | "developer-tooling" | "component-libraries";

/**
 * One of the three things the site is organised around. `atWork` is the day
 * job's side of it, which cannot be shown; the projects carrying this pillar's
 * id are the side that can.
 */
export type Pillar = {
  id: PillarId;
  name: string;
  atWork: string;
  /** One more thing to open that is not a project, such as the MCP endpoint. */
  also?: { label: string; href: string };
};

export type Project = {
  name: string;
  description: string;
  website: string;
  /** Absent for closed-source work. The Source link is skipped, not broken. */
  github?: string;
  /** Text for the `website` link. Defaults to "Visit"; "App Store" for apps. */
  linkLabel?: string;
  /** Where it runs, e.g. "Web", "macOS", "iPhone · iPad · Apple TV". */
  platform?: string;
  /**
   * Which of the three things Steve works on this is the public version of.
   * It is the label on the project's card.
   */
  pillar?: PillarId;
  /**
   * Gets a card with its picture on the home page, in the order the projects
   * are listed. One without is a line under Also shipped, so a new side
   * project lands there by default and the cards stop multiplying.
   */
  featured?: boolean;
  /** The command that installs it, offered with a copy button on its card. */
  install?: string;
  /** What the picture shows, for anyone who cannot see it. */
  imageAlt?: string;
  /**
   * Which part of the picture to keep when its frame is a different shape, as
   * a CSS `object-position`. Defaults to the top.
   */
  imageFocus?: string;
  defaultExpanded: boolean;
  logoUrl?: string;
  icon?: string;
  tags?: (keyof typeof iconMap)[];
  image?: string;
  /**
   * A demo that plays on the card, ported from the product's own site. The
   * `image` stays as its poster: what shows before the scene loads and with
   * reduced motion.
   */
  scene?: "dashbar" | "bin-man" | "snag";
  /**
   * Extra prose for the project dialog. Absent is fine: every tile opens a
   * dialog regardless, since the enlarged screenshot is the baseline reason
   * to open one.
   */
  details?: ProjectDetails;
};

export type Resume = {
  name: string;
  initials: string;
  url: string;
  location: string;
  locationLink: string;
  description: string;
  summary: string;
  avatarUrl: string;
  skills: Skill[];
  highlights: Highlight[];
  pillars: Pillar[];
  contact: Contact;
  work: WorkExperience[];
  education: EducationItem[];
  otherWork: WorkExperience[];
  projects: Project[];
};
