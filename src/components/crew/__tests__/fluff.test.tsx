import { HERO_DRAFT } from "@/components/sections/hero";
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Fluff, type DraftPiece } from "../fluff";

const DRAFT: DraftPiece[] = [
  { text: "As a passionate thought leader, ", fluff: true },
  { text: "I build tools" },
  { text: ", wearing many hats", fluff: true },
  { text: "." },
];

const LINK = { label: "Somewhere", href: "#" };
const hero = () =>
  render(
    <Fluff draft={DRAFT} snag={LINK} binMan={LINK}>
      <p>The introduction.</p>
    </Fluff>,
  );

const kept = (draft: DraftPiece[]) =>
  draft
    .filter((piece) => !piece.fluff)
    .map((piece) => piece.text)
    .join("");

describe("the hero's first draft", () => {
  it("leaves the headline, word for word, when every lump is binned", () => {
    expect(kept(HERO_DRAFT)).toBe("I build what other teams build with.");
    expect(HERO_DRAFT.filter((piece) => piece.fluff)).toHaveLength(5);
  });

  it("reads as a sentence after each lump goes, in the order they go", () => {
    let pieces = HERO_DRAFT;
    for (const lump of HERO_DRAFT.filter((piece) => piece.fluff)) {
      pieces = pieces.filter((piece) => piece !== lump);
      const sentence = pieces.map((piece) => piece.text).join("");
      expect(sentence).toMatch(/^[A-Z][^]*[a-z]\.$/);
      expect(sentence).not.toMatch(/\s[,.]|\s\s|,,/);
    }
  });
});

describe("Fluff, as the server sends it", () => {
  const original = window.matchMedia;

  beforeEach(() => {
    // Asked for less motion: the routine never plays.
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query.includes("prefers-reduced-motion"),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
  });
  afterEach(() => {
    window.matchMedia = original;
  });

  it("is the finished headline, the only h1, with the introduction", () => {
    hero();
    const [heading] = screen.getAllByRole("heading", { level: 1 });
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(heading.textContent).toBe("I build tools.");
    expect(heading).toHaveAccessibleName("I build tools.");
    expect(screen.getByText("The introduction.")).toBeInTheDocument();
  });

  it("holds the sheet open with the draft in an attribute, not in the page's text", () => {
    const { container } = hero();
    expect(container.textContent).not.toContain("thought leader");
    expect(
      container.querySelector(
        '[data-text="As a passionate thought leader, I build tools, wearing many hats."]',
      ),
    ).toHaveAttribute("aria-hidden", "true");
  });

  it("does nothing when asked to play again with motion reduced", () => {
    hero();
    fireEvent.click(screen.getByRole("button", { name: /Play it again/ }));
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "I build tools.",
    );
    expect(screen.queryByText("First draft")).toBeNull();
  });
});
