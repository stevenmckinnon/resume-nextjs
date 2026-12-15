import { act, render, screen } from "@/test/utils";
import { resetSceneForTests, SCENE_KEY, setClockForTests } from "@/lib/scene";
import { installStorage } from "@/test/storage";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { SceneKeeper } from "../scene-keeper";
import { Street } from "../street";

const root = document.documentElement;
const LINKS = {
  snag: { label: "Snag", href: "https://snag.example" },
  binMan: { label: "Bin Man", href: "https://binman.example" },
};

beforeEach(() => {
  resetSceneForTests();
  installStorage();
  root.removeAttribute("data-scene");
  document.head.innerHTML = '<meta name="theme-color" content="#fff8e7">';
});

afterEach(() => {
  root.removeAttribute("data-scene");
  root.removeAttribute("data-scene-fade");
});

describe("SceneKeeper", () => {
  it("follows Glasgow's clock once the page has loaded", () => {
    setClockForTests({ day: "Tuesday", hour: 21 });
    render(<SceneKeeper />);
    expect(root.dataset.scene).toBe("evenings");
    expect(
      document.querySelector('meta[name="theme-color"]')?.getAttribute(
        "content",
      ),
    ).toBe("#111942");
  });

  it("keeps a stored choice over the clock", () => {
    window.localStorage.setItem(SCENE_KEY, "day");
    setClockForTests({ day: "Tuesday", hour: 21 });
    render(<SceneKeeper />);
    expect(root.dataset.scene).toBe("day");
  });
});

describe("the street's switch", () => {
  it("changes the whole page and says which half is showing", () => {
    setClockForTests({ day: "Tuesday", hour: 11 });
    render(
      <>
        <SceneKeeper />
        <Street {...LINKS} />
      </>,
    );
    const day = screen.getByRole("button", { name: "Day job" });
    const evenings = screen.getByRole("button", { name: "Evenings" });
    expect(root.dataset.scene).toBe("day");
    expect(day).toHaveAttribute("aria-pressed", "true");

    act(() => evenings.click());
    expect(root.dataset.scene).toBe("evenings");
    expect(evenings).toHaveAttribute("aria-pressed", "true");
    expect(day).toHaveAttribute("aria-pressed", "false");
    expect(window.localStorage.getItem(SCENE_KEY)).toBe("evenings");

    // Back to what the clock says: shown, and no longer remembered.
    act(() => day.click());
    expect(root.dataset.scene).toBe("day");
    expect(window.localStorage.getItem(SCENE_KEY)).toBeNull();
  });
});
