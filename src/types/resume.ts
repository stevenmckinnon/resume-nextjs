export type SocialLink = {
  name: string;
  url: string;
  /** Listed as a `sameAs` profile in the page's structured data. */
  navbar?: boolean;
};

export type Contact = {
  email: string;
  social: {
    [key: string]: SocialLink;
  };
};

export type WorkExperience = {
  company: string;
  /** Used where the full name is more than the sentence needs. */
  shortName?: string;
  href: string;
  location?: string;
  title: string;
  start: string;
  /** Absent for the role he is in now. */
  end?: string;
  description?: string | string[];
};

export type EducationItem = {
  school: string;
  href: string;
  degree: string;
  start: string;
  end: string;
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

export type PillarId = "ai" | "developer-tooling" | "component-libraries";

/**
 * One of the three things the day job is made of. `atWork` is the day job's
 * side of it, which cannot be shown; the projects carrying this pillar's id
 * are the side that can.
 */
export type Pillar = {
  id: PillarId;
  name: string;
  atWork: string;
};

export type Project = {
  name: string;
  description: string;
  /**
   * The card's text on the home page, where the description is written for
   * somewhere else (the print CV, the markdown, the MCP server).
   */
  standfirst?: string;
  website: string;
  /** Absent for closed-source work. The Source link is skipped, not broken. */
  github?: string;
  /** Text for the `website` link. Defaults to "Visit"; "App Store" for apps. */
  linkLabel?: string;
  /** Where it runs, e.g. "Web", "macOS", "iPhone · iPad · Apple TV". */
  platform?: string;
  /** Which of the three things Steve works on this is the public version of. */
  pillar?: PillarId;
  /**
   * Gets a card with its picture on the home page, in the order the projects
   * are listed. One without is a line under Also shipped, so a new side
   * project lands there by default and the cards stop multiplying.
   */
  featured?: boolean;
  /** The command that installs it, offered with a copy button on its card. */
  install?: string;
  /** The card's picture. Only a featured project needs one. */
  image?: string;
  /** What the picture shows, for anyone who cannot see it. */
  imageAlt?: string;
  /**
   * Which part of the picture to keep when its frame is a different shape, as
   * a CSS `object-position`. Defaults to the top.
   */
  imageFocus?: string;
  /**
   * A demo that plays on the card, ported from the product's own site. The
   * `image` stays as its poster: what shows before the scene loads and with
   * reduced motion.
   */
  scene?: "dashbar" | "bin-man" | "snag";
};

export type Resume = {
  name: string;
  /** The site's main address: metadata, the share card, the footer. */
  url: string;
  /** The same site at its short address. The CV prints this one. */
  shortUrl: string;
  location: string;
  description: string;
  summary: string;
  skills: Skill[];
  highlights: Highlight[];
  pillars: Pillar[];
  contact: Contact;
  work: WorkExperience[];
  education: EducationItem[];
  otherWork: WorkExperience[];
  projects: Project[];
};
