import { describe, expect, it } from "vitest";
import { gridTicks } from "./CashflowChart";

describe("gridTicks", () => {
  it("picks round steps that fit under the highest value", () => {
    expect(gridTicks(27000000)).toEqual([0, 10000000, 20000000]);
    expect(gridTicks(9000000)).toEqual([0, 2000000, 4000000]);
    expect(gridTicks(0)).toEqual([0]);
  });
});
