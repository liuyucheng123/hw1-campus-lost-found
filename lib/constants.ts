export const ITEM_STATUS = {
  UNCLAIMED: "UNCLAIMED",
  CLAIMED: "CLAIMED",
  CLOSED: "CLOSED",
} as const;

export type ItemStatus = (typeof ITEM_STATUS)[keyof typeof ITEM_STATUS];

export const CLAIM_STATUS = {
  PENDING: "PENDING",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
} as const;

export type ClaimStatus = (typeof CLAIM_STATUS)[keyof typeof CLAIM_STATUS];

export const ROLE = {
  USER: "USER",
  ADMIN: "ADMIN",
} as const;

export type Role = (typeof ROLE)[keyof typeof ROLE];

export const ITEM_STATUS_LABEL: Record<ItemStatus, string> = {
  UNCLAIMED: "待认领",
  CLAIMED: "已认领",
  CLOSED: "已关闭",
};

export const CLAIM_STATUS_LABEL: Record<ClaimStatus, string> = {
  PENDING: "待审核",
  APPROVED: "已通过",
  REJECTED: "已拒绝",
};

export const PAGE_SIZE = 9;
