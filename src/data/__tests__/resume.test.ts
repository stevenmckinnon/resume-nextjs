import { describe, expect, it } from "vitest";
import { DATA } from "../resume";

const lines = (description: string | string[] | undefined) =>
  Array.isArray(description) ? description : description ? [description] : [];

/** Every figure in a line: "20+", "10+", "eight", "twenty-plus". */
const figures = (text: string) =>
  text.match(/\b\d+\+?|\b(?:eight|twenty-plus|ten-plus)\b/gi) ?? [];

const SAME: Record<string, string> = {
  eight: "8",
  "twenty-plus": "20+",
  "ten-plus": "10+",
};
const plain = (figure: string) => SAME[figure.toLowerCase()] ?? figure;

describe("the claims in the data", () => {
  const roles = DATA.work.flatMap((role) => lines(role.description)).join(" ");
  const backed = new Set(figures(roles).map(plain));

  it("gives a pillar's day-job line no figure the roles do not give", () => {
    for (const pillar of DATA.pillars) {
      for (const figure of figures(pillar.atWork)) {
        expect(backed, `${pillar.name}: ${figure}`).toContain(plain(figure));
      }
    }
  });

  it("states large only figures the roles give", () => {
    for (const { value, label } of DATA.highlights) {
      expect(backed, `${value} ${label}`).toContain(plain(value));
    }
  });

  it("features only projects that have a picture and words for it", () => {
    for (const project of DATA.projects.filter((each) => each.featured)) {
      expect(project.image, project.name).toBeTruthy();
      expect(project.imageAlt, project.name).toBeTruthy();
    }
  });

  it("gives every featured project a standfirst that fits a card", () => {
    for (const project of DATA.projects.filter((each) => each.featured)) {
      expect(project.standfirst, project.name).toBeTruthy();
      expect(project.standfirst!.length, project.name).toBeLessThanOrEqual(160);
    }
  });

  it("lists at most four others under Also shipped, each in a line", () => {
    const listed = DATA.projects.filter(
      (each) => !each.featured && each.listed !== false,
    );
    expect(listed.length).toBeLessThanOrEqual(4);
    for (const project of listed) {
      const line = project.standfirst ?? project.description;
      expect(line.length, project.name).toBeLessThanOrEqual(120);
    }
  });
});
