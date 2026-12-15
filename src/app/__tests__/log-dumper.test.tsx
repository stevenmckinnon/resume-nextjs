import { fireEvent, render, screen, within } from "@/test/utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Page from "../log-dumper/page";

const lines = () =>
  within(screen.getByRole("log", { name: "Log lines" }))
    .getAllByRole("listitem")
    .map((line) => line.textContent ?? "");

describe("the Log Dumper page", () => {
  // The provider forwards every line to the browser console; keep the test output clean.
  beforeEach(() => {
    for (const method of ["log", "info", "warn", "error", "debug"] as const) {
      vi.spyOn(console, method).mockImplementation(() => {});
    }
  });
  afterEach(() => vi.restoreAllMocks());

  it("has one top heading and the install command", () => {
    render(<Page />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(
      screen.getByText(
        // The command is in pieces that do not break, so match the whole code.
        (_, element) =>
          element?.tagName === "CODE" &&
          element.textContent === "pnpm add @stevenmckinnon/log-dumper",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Back to Things I made" }),
    ).toHaveAttribute("href", "/#things");
  });

  it("writes a line to the console for each button pressed", () => {
    render(<Page />);
    expect(lines()).toEqual(["Nothing yet. Press a button."]);

    fireEvent.click(screen.getByRole("button", { name: "Add one" }));
    expect(lines().some((line) => line.includes("Count went up"))).toBe(true);
    expect(lines().some((line) => line.includes('"count":1'))).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "Log a warning" }));
    expect(lines().at(-1)).toMatch(/warn.*A warning, on purpose/);

    fireEvent.click(screen.getByRole("button", { name: "Log an error" }));
    expect(lines().at(-1)).toMatch(/error.*An error, on purpose/);
  });

  it("shows the named logger's lines with its name", () => {
    render(<Page />);
    fireEvent.click(screen.getByRole("button", { name: "Log in" }));
    expect(lines().at(-1)).toMatch(/\[auth\] User logged in/);
  });

  it("clears both streams", () => {
    render(<Page />);
    fireEvent.click(screen.getByRole("button", { name: "Log in" }));
    fireEvent.click(screen.getByRole("button", { name: "Log a warning" }));
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(lines()).toEqual(["Nothing yet. Press a button."]);
  });

  it("catches a crash in the error boundary and puts the page back", () => {
    render(<Page />);
    fireEvent.click(screen.getByRole("button", { name: "Crash it" }));
    expect(
      screen.getByRole("heading", { level: 1, name: "Caught it." }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Put it back" }));
    expect(
      screen.getByRole("heading", { level: 1, name: "Log Dumper" }),
    ).toBeInTheDocument();
  });
});
