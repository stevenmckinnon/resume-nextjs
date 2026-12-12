import { act, fireEvent, render, screen } from "@testing-library/react";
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

const pass = (ms: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });

// The routine with motion allowed: one lump at a time, each counted when it
// lands. jsdom has no Web Animations, so a flight ends the moment it starts.
describe("Fluff, in motion", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("bins one lump at a time and signs off only when the last has landed", async () => {
    render(<Fluff draft={DRAFT} />);
    fireEvent.click(screen.getByRole("button", { name: "Bin the fluff" }));

    // The first lump is marked, then lifted.
    await pass(310);
    expect(sentence()).toBe("I'm a front-end developer and thought leader.");
    expect(screen.getByText("In the bin: 1")).toBeInTheDocument();
    expect(screen.getByText("First draft")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Bin the fluff" }),
    ).toBeDisabled();

    await pass(1000);
    expect(sentence()).toBe("I'm a front-end developer.");
    expect(screen.getByText("In the bin: 2")).toBeInTheDocument();
    expect(screen.getByText("Second draft")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Put it back" })).toBeEnabled();
    // Nothing is left in the air.
    expect(document.body.querySelector("body > span")).toBeNull();
  });

  it("marks the lumps as struck out, so the first draft is not read as the real one", () => {
    render(<Fluff draft={DRAFT} />);
    const struck = [...screen.getByTestId("draft").querySelectorAll("del")];
    expect(struck.map((node) => node.textContent)).toEqual([
      "passionate, ",
      " and thought leader",
    ]);
  });
});
