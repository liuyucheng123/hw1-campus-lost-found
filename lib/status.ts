import { ITEM_STATUS, type ItemStatus } from "@/lib/constants";

/** 物品状态机：待认领 → 已认领 → 已关闭；已关闭为终态 */
const ITEM_TRANSITIONS: Record<ItemStatus, readonly ItemStatus[]> = {
  [ITEM_STATUS.UNCLAIMED]: [ITEM_STATUS.CLAIMED, ITEM_STATUS.CLOSED],
  [ITEM_STATUS.CLAIMED]: [ITEM_STATUS.CLOSED],
  [ITEM_STATUS.CLOSED]: [],
};

export function canTransitionItem(from: string, to: ItemStatus): boolean {
  if (!(from in ITEM_TRANSITIONS)) return false;
  return ITEM_TRANSITIONS[from as ItemStatus].includes(to);
}

/** 只有「待认领」物品下的「待审核」申请才可以被处理 */
export function canReviewClaim(claimStatus: string, itemStatus: string): boolean {
  return claimStatus === "PENDING" && itemStatus === ITEM_STATUS.UNCLAIMED;
}

export function isItemStatus(value: string): value is ItemStatus {
  return value === ITEM_STATUS.UNCLAIMED || value === ITEM_STATUS.CLAIMED || value === ITEM_STATUS.CLOSED;
}
