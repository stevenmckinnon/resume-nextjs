import {
  Foundations,
  FoundationsToggle,
  setFoundations,
} from "@/components/foundations";
import { setNumberKeysEnabled } from "@/lib/preferences";
import { act, render, screen } from "@/test/utils";
import { fireEvent } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const setup = () =>
  render(
    <>
      <FoundationsToggle />
      <input aria-label="A field" />
      <Foundations />
    </>,
  );

const isDrawn = () => document.documentElement.hasAttribute("data-foundations");
const block = () => screen.queryByRole("complementary", { name: "Foundations" });

describe("Foundations", () => {
  let now = 0;

  beforeEach(() => {
    now = 1000;
    vi.spyOn(performance, "now").mockImplementation(() => now);
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        disconnect() {}
      },
    );
  });

  afterEach(() => {
    act(() => {
      setFoundations(false);
      setNumberKeysEnabled(true);
    });
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("is off until asked for", () => {
    setup();

    expect(isDrawn()).toBe(false);
    expect(block()).toBeNull();
  });

  it("switches on with a tap of F and off with another", () => {
    setup();

    fireEvent.keyDown(document.body, { key: "f" });
    now += 80;
    fireEvent.keyUp(document.body, { key: "f" });
    expect(isDrawn()).toBe(true);
    expect(block()).not.toBeNull();

    fireEvent.keyDown(document.body, { key: "f" });
    now += 80;
    fireEvent.keyUp(document.body, { key: "f" });
    expect(isDrawn()).toBe(false);
    expect(block()).toBeNull();
  });

  it("is only a look while F is held", () => {
    setup();

    fireEvent.keyDown(document.body, { key: "f" });
    expect(isDrawn()).toBe(true);

    now += 900;
    fireEvent.keyUp(document.body, { key: "f" });
    expect(isDrawn()).toBe(false);
  });

  it("ends a held look when the window loses focus", () => {
    setup();

    fireEvent.keyDown(document.body, { key: "f" });
    fireEvent.blur(window);

    expect(isDrawn()).toBe(false);
  });

  it("puts the drawing away on Escape", () => {
    setup();
    act(() => setFoundations(true));

    fireEvent.keyDown(document.body, { key: "Escape" });

    expect(isDrawn()).toBe(false);
  });

  it("leaves an F typed into a field alone", () => {
    setup();

    fireEvent.keyDown(screen.getByLabelText("A field"), { key: "f" });

    expect(isDrawn()).toBe(false);
  });

  it("leaves browser shortcuts that use F alone", () => {
    setup();

    fireEvent.keyDown(document.body, { key: "f", metaKey: true });
    fireEvent.keyDown(document.body, { key: "f", ctrlKey: true });

    expect(isDrawn()).toBe(false);
  });

  it("does not listen for F when single-key shortcuts are off", () => {
    setup();
    act(() => setNumberKeysEnabled(false));

    fireEvent.keyDown(document.body, { key: "f" });

    expect(isDrawn()).toBe(false);
    expect(
      screen.getByRole("button", { name: "Foundations" }),
    ).not.toHaveAttribute("aria-keyshortcuts");
  });

  it("has a switch that says which way it is set", () => {
    setup();
    const toggle = screen.getByRole("button", { name: "Foundations" });
    expect(toggle).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(toggle);
    expect(isDrawn()).toBe(true);
    expect(toggle).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(screen.getByRole("button", { name: "Hide" }));
    expect(isDrawn()).toBe(false);
    expect(toggle).toHaveAttribute("aria-pressed", "false");
  });

  it("reports what it measured in the title block", () => {
    setup();
    act(() => setFoundations(true));

    const facts = block();
    expect(facts).toHaveTextContent("Viewport");
    expect(facts).toHaveTextContent(`${window.innerWidth} × ${window.innerHeight}`);
    expect(facts).toHaveTextContent("Tab stops");
  });
});
