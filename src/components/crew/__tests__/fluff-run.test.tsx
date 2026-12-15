import { act, fireEvent, render, screen } from "@testing-library/react";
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

const heading = () => screen.getByRole("heading", { level: 1 });

const pass = (ms: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });

// The routine with motion allowed: one lump at a time, each counted when it
// lands. jsdom has no Web Animations, and no canvas to find the bin on, so a
// lump is in the bin the moment it leaves the sentence.
describe("Fluff, in motion", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("puts the draft round the headline's words, then bins it a lump at a time", async () => {
    hero();
    fireEvent.click(screen.getByRole("button", { name: /Play it again/ }));

    // The first draft, whole. Read out, the heading is still the headline.
    expect(heading().textContent).toBe(
      "As a passionate thought leader, I build tools, wearing many hats.",
    );
    expect(heading()).toHaveAccessibleName("I build tools.");
    expect(screen.getByText("First draft")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Skip" })).toBeInTheDocument();

    // Left whole long enough to read, with nothing marked yet.
    await pass(1150);
    expect(heading().textContent).toBe(
      "As a passionate thought leader, I build tools, wearing many hats.",
    );
    expect(heading().querySelector(".bg-hivis")).toBeNull();

    // Then marked, and gone.
    await pass(360);
    expect(heading().textContent).toBe("I build tools, wearing many hats.");
    expect(screen.getByText("In the bin: 1")).toBeInTheDocument();

    await pass(1000);
    expect(heading().textContent).toBe("I build tools.");
    expect(screen.getByText("In the bin: 2")).toBeInTheDocument();
    expect(screen.getByText("Second draft")).toBeInTheDocument();
    expect(screen.getByText("Signed off")).toBeInTheDocument();
    // The crab has the last word, in the street's bubble.
    expect(screen.getByText(/^Two lumps of fluff\./)).toBeInTheDocument();
    // Nothing is left in the air.
    expect(document.body.querySelector("body > span")).toBeNull();

    // Then the page is as the server sent it.
    await pass(2500);
    expect(screen.queryByText("Second draft")).toBeNull();
    expect(screen.queryByText("Signed off")).toBeNull();
    expect(
      screen.getByRole("button", { name: /Play it again/ }),
    ).toBeInTheDocument();
  });

  it("finishes at once when a key is pressed", async () => {
    hero();
    fireEvent.click(screen.getByRole("button", { name: /Play it again/ }));
    await pass(100);
    fireEvent.keyDown(window, { key: "ArrowDown" });
    expect(heading().textContent).toBe("I build tools.");
    expect(screen.queryByText("First draft")).toBeNull();

    // And stays finished: the lumps still to go do not come back.
    await pass(3000);
    expect(heading().textContent).toBe("I build tools.");
    expect(screen.queryByText("Signed off")).toBeNull();
  });

  it("finishes at once from the Skip button", async () => {
    hero();
    fireEvent.click(screen.getByRole("button", { name: /Play it again/ }));
    await pass(1600);
    fireEvent.click(screen.getByRole("button", { name: "Skip" }));
    expect(heading().textContent).toBe("I build tools.");
    expect(
      screen.getByRole("button", { name: /Play it again/ }),
    ).toBeInTheDocument();
  });

  it("hides the draft's words from assistive technology", () => {
    hero();
    fireEvent.click(screen.getByRole("button", { name: /Play it again/ }));
    const extra = [...heading().querySelectorAll("[data-fluff]")];
    expect(extra.map((node) => node.textContent)).toEqual([
      "As a passionate thought leader, ",
      ", wearing many hats",
    ]);
    for (const node of extra)
      expect(node).toHaveAttribute("aria-hidden", "true");
  });
});
