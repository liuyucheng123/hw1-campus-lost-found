import { describe, expect, it } from "vitest";
import { maskStudentNo, toDateInputValue } from "@/lib/format";

describe("maskStudentNo", () => {
  it("保留前 4 位与后 2 位", () => {
    expect(maskStudentNo("20230002")).toBe("2023**02");
  });

  it("短学号全部打码", () => {
    expect(maskStudentNo("1234")).toBe("****");
  });
});

describe("toDateInputValue", () => {
  it("输出 YYYY-MM-DD", () => {
    expect(toDateInputValue("2026-11-01T12:00:00+08:00")).toBe("2026-11-01");
  });
});
