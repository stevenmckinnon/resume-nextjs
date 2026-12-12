import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Fluff, type DraftPiece } from "../fluff";

const DRAFT: DraftPiece[] = [
  { text: "I'm a " },
  { text: "passionate, ", fluff: true },
  { text: "front-end developer" },
  { text: " and thought leader", fluff: true },
  { text: "." },
];

const sentence = () =>
  [...screen.getByTestId("draft").childNodes]
    .filter((node) => !(node instanceof HTMLElement && node.hidden))
    .map((node) => node.textContent)
    .join("");

describe("Fluff", () => {
  const original = window.matchMedia;

  beforeEach(() => {
    // Asked for less motion: nothing flies, the second draft is simply shown.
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

  it("starts on the first draft, buzzwords and all", () => {
    render(<Fluff draft={DRAFT} />);
    expect(sentence()).toBe(
      "I'm a passionate, front-end developer and thought leader.",
    );
    expect(screen.getByText("First draft")).toBeInTheDocument();
    expect(screen.getByText("In the bin: 0")).toBeInTheDocument();
  });

  it("bins every buzzword and leaves the true sentence", () => {
    render(<Fluff draft={DRAFT} />);
    fireEvent.click(screen.getByRole("button", { name: "Bin the fluff" }));
    expect(sentence()).toBe("I'm a front-end developer.");
    expect(screen.getByText("Second draft")).toBeInTheDocument();
    expect(screen.getByText("In the bin: 2")).toBeInTheDocument();
    expect(screen.getByText(/^Two lumps of fluff\./)).toBeInTheDocument();
  });

  it("puts it all back when asked", () => {
    render(<Fluff draft={DRAFT} />);
    fireEvent.click(screen.getByRole("button", { name: "Bin the fluff" }));
    fireEvent.click(screen.getByRole("button", { name: "Put it back" }));
    expect(sentence()).toBe(
      "I'm a passionate, front-end developer and thought leader.",
    );
    expect(screen.getByText("In the bin: 0")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Bin the fluff" }),
    ).toBeInTheDocument();
  });
});
