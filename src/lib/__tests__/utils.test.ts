import { describe, it, expect, beforeEach, afterEach } from "vitest";
import {
  cn,
  calculateYearsOfExperience,
  monthIndex,
  parseMonthYear,
} from "../utils";

describe("Utility Functions", () => {
  describe("cn function", () => {
    it("merges class names correctly", () => {
      expect(cn("class1", "class2")).toBe("class1 class2");
      expect(cn("class1", { class2: true, class3: false })).toBe(
        "class1 class2",
      );
      expect(cn("class1", ["class2", "class3"])).toBe("class1 class2 class3");
    });
  });

  describe("calculateYearsOfExperience function", () => {
    let originalDate: DateConstructor;

    beforeEach(() => {
      originalDate = global.Date;
    });

    afterEach(() => {
      global.Date = originalDate;
    });

    it("calculates years of experience correctly", () => {
      // Create a fixed date for testing (March 1, 2024)
      const fixedDate = new Date(2024, 2, 1);

      // Mock Date constructor and methods
      global.Date = class extends originalDate {
        constructor(value?: number | string | Date) {
          if (arguments.length === 0) {
            super(fixedDate);
          } else {
            super(value as string | number | Date);
          }
        }

        static now() {
          return fixedDate.getTime();
        }
      } as unknown as DateConstructor;

      // Start date is 2014-06-01, so on 2024-03-01 it should be about 9.75 years
      // which rounds down to 9 years
      expect(calculateYearsOfExperience("2014-06-30")).toBe(9);
    });
  });

  describe("parseMonthYear and monthIndex", () => {
    it("reads the dates the roles are written in, as months that subtract", () => {
      expect(
        parseMonthYear("February 2024") - parseMonthYear("March 2022"),
      ).toBe(23);
      expect(monthIndex(new Date(2024, 1, 14))).toBe(
        parseMonthYear("February 2024"),
      );
    });

    it("refuses a date it cannot read, so a typo in the data fails loudly", () => {
      expect(() => parseMonthYear("Feb 2024")).toThrow(/February 2024/);
      expect(() => parseMonthYear("February 24")).toThrow();
    });
  });
});
