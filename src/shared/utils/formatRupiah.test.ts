import { describe, expect, it } from "vitest";
import { formatRupiah } from "./formatRupiah";

describe("formatRupiah", () => {
  it("formats positive number with Rupiah prefix and dots", () => {
    expect(formatRupiah(1250000)).toBe("Rp 1.250.000");
  });

  it("formats zero", () => {
    expect(formatRupiah(0)).toBe("Rp 0");
  });

  it("formats negative number", () => {
    expect(formatRupiah(-500000)).toBe("Rp -500.000");
  });

  it("formats large number", () => {
    expect(formatRupiah(1000000000)).toBe("Rp 1.000.000.000");
  });

  it("formats small number", () => {
    expect(formatRupiah(500)).toBe("Rp 500");
  });
});
