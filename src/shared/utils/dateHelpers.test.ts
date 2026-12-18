import { describe, expect, it } from "vitest";
import { formatDate, getMonthLabel } from "./dateHelpers";

describe("formatDate", () => {
  it("formats a date string into a readable Indonesian date", () => {
    expect(formatDate("2026-12-18")).toBe("18 Des 2026");
  });

  it("formats a Date object", () => {
    expect(formatDate(new Date(2026, 0, 5))).toBe("5 Jan 2026");
  });
});

describe("getMonthLabel", () => {
  it("returns Indonesian month labels", () => {
    expect(getMonthLabel("2026-11")).toBe("Nov 26");
    expect(getMonthLabel("2026-12")).toBe("Des 26");
    expect(getMonthLabel("2026-08")).toBe("Agt 26");
  });
});
