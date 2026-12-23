import { describe, expect, it } from "vitest";
import {
  formatDate,
  formatDayMonth,
  formatLongDate,
  getGreeting,
  getMonthLabel,
} from "./dateHelpers";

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
    expect(getMonthLabel("2026-08")).toBe("Agu 26");
  });
});

describe("formatDate with invalid input", () => {
  it("returns the original text", () => {
    expect(formatDate("")).toBe("");
    expect(formatDayMonth("besok")).toBe("besok");
  });
});

describe("dashboard date labels", () => {
  it("formats short and long Indonesian dates", () => {
    expect(formatDayMonth("2026-08-03")).toBe("3 Agu");
    expect(formatLongDate(new Date(2026, 11, 23))).toBe("Rabu, 23 Desember 2026");
  });

  it("greets by the hour", () => {
    const at = (hour: number) => getGreeting(new Date(2026, 11, 23, hour));
    expect([3, 4, 10, 11, 15, 18].map(at)).toEqual([
      "Selamat malam",
      "Selamat pagi",
      "Selamat pagi",
      "Selamat siang",
      "Selamat sore",
      "Selamat malam",
    ]);
  });
});
