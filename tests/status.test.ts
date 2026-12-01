import { describe, expect, it } from "vitest";
import { canReviewClaim, canTransitionItem, isItemStatus } from "@/lib/status";

describe("物品状态机", () => {
  it("待认领可以变为已认领或已关闭", () => {
    expect(canTransitionItem("UNCLAIMED", "CLAIMED")).toBe(true);
    expect(canTransitionItem("UNCLAIMED", "CLOSED")).toBe(true);
  });

  it("已认领只能关闭，不能回到待认领", () => {
    expect(canTransitionItem("CLAIMED", "CLOSED")).toBe(true);
    expect(canTransitionItem("CLAIMED", "UNCLAIMED")).toBe(false);
  });

  it("已关闭是终态", () => {
    expect(canTransitionItem("CLOSED", "UNCLAIMED")).toBe(false);
    expect(canTransitionItem("CLOSED", "CLAIMED")).toBe(false);
  });

  it("未知状态一律拒绝", () => {
    expect(canTransitionItem("UNKNOWN", "CLOSED")).toBe(false);
  });
});

describe("认领审核条件", () => {
  it("只有待审核申请 + 待认领物品可以审核", () => {
    expect(canReviewClaim("PENDING", "UNCLAIMED")).toBe(true);
    expect(canReviewClaim("APPROVED", "UNCLAIMED")).toBe(false);
    expect(canReviewClaim("PENDING", "CLAIMED")).toBe(false);
  });
});

describe("isItemStatus", () => {
  it("识别合法与非法状态", () => {
    expect(isItemStatus("UNCLAIMED")).toBe(true);
    expect(isItemStatus("CLOSED")).toBe(true);
    expect(isItemStatus("pending")).toBe(false);
  });
});
