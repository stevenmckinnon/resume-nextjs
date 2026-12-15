import { installStorage } from "@/test/storage";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  chooseScene,
  clockScene,
  readChoice,
  readScene,
  resetSceneForTests,
  SCENE_KEY,
  SCENE_SCRIPT,
  setClockForTests,
  streetScene,
} from "../scene";

const TUESDAY_NOON = { day: "Tuesday", hour: 12 };
const TUESDAY_NIGHT = { day: "Tuesday", hour: 20 };
const SATURDAY_NOON = { day: "Saturday", hour: 12 };

beforeEach(() => {
  resetSceneForTests();
  installStorage();
  document.documentElement.removeAttribute("data-scene");
});

afterEach(() => {
  document.documentElement.removeAttribute("data-scene");
});

describe("clockScene", () => {
  it("is day at the desk and evenings behind the camera", () => {
    expect(clockScene(TUESDAY_NOON)).toBe("day");
    expect(clockScene(TUESDAY_NIGHT)).toBe("evenings");
    expect(clockScene(SATURDAY_NOON)).toBe("evenings");
    expect(clockScene({ day: "Wednesday", hour: 2 })).toBe("evenings");
  });
});

describe("the store", () => {
  it("follows the clock when nothing was chosen", () => {
    setClockForTests(TUESDAY_NIGHT);
    expect(readChoice()).toBeNull();
    expect(readScene()).toBe("evenings");
  });

  it("prefers a choice stored on an earlier visit", () => {
    window.localStorage.setItem(SCENE_KEY, "day");
    setClockForTests(TUESDAY_NIGHT);
    expect(readScene()).toBe("day");
  });

  it("ignores a stored value that is not a scene", () => {
    window.localStorage.setItem(SCENE_KEY, "purple");
    setClockForTests(TUESDAY_NOON);
    expect(readChoice()).toBeNull();
    expect(readScene()).toBe("day");
  });

  it("remembers a choice that differs from the clock", () => {
    setClockForTests(TUESDAY_NOON);
    chooseScene("evenings");
    expect(readScene()).toBe("evenings");
    expect(window.localStorage.getItem(SCENE_KEY)).toBe("evenings");
  });

  it("goes back to the clock when the choice is what the clock says", () => {
    setClockForTests(TUESDAY_NOON);
    chooseScene("evenings");
    chooseScene("day");
    expect(readScene()).toBe("day");
    expect(readChoice()).toBe("day");
    expect(window.localStorage.getItem(SCENE_KEY)).toBeNull();
  });

  it("carries on for the visit when storage refuses", () => {
    window.localStorage.setItem = () => {
      throw new Error("quota");
    };
    setClockForTests(TUESDAY_NOON);
    expect(() => chooseScene("evenings")).not.toThrow();
    expect(readScene()).toBe("evenings");
  });
});

describe("the head script", () => {
  const run = () => new Function(SCENE_SCRIPT)();

  it("sets a stored scene on <html>", () => {
    window.localStorage.setItem(SCENE_KEY, "evenings");
    run();
    expect(document.documentElement.dataset.scene).toBe("evenings");
  });

  it("leaves <html> alone with nothing stored, or nonsense", () => {
    run();
    expect(document.documentElement.hasAttribute("data-scene")).toBe(false);
    window.localStorage.setItem(SCENE_KEY, '"><script>');
    run();
    expect(document.documentElement.hasAttribute("data-scene")).toBe(false);
  });
});

describe("streetScene", () => {
  it("is the plain day before the page has loaded", () => {
    expect(streetScene(null, null, null)).toEqual({
      sky: "day",
      job: "desk",
      asleep: false,
    });
  });

  it("draws a choice as chosen", () => {
    expect(
      streetScene("evenings", "evenings", { day: "Tuesday", hour: 2 }),
    ).toEqual({ sky: "night", job: "camera", asleep: false });
    expect(streetScene("day", "day", TUESDAY_NIGHT).sky).toBe("day");
  });

  it("puts the clock's street under the page's sky", () => {
    // A Saturday noon is the evenings' half of the week: night sky, camera.
    expect(streetScene("evenings", null, SATURDAY_NOON)).toEqual({
      sky: "night",
      job: "camera",
      asleep: false,
    });
    expect(
      streetScene("evenings", null, { day: "Tuesday", hour: 2 }).asleep,
    ).toBe(true);
  });
});
