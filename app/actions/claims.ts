"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { canReviewClaim, canTransitionItem } from "@/lib/status";
import { CLAIM_STATUS, ITEM_STATUS } from "@/lib/constants";
import { claimSchema, fieldErrorsOf, type FormState } from "@/lib/validation";

/** 提交认领申请 */
export async function createClaimAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, formError: "请先登录后再认领" };
  }

  const parsed = claimSchema.safeParse({
    itemId: formData.get("itemId"),
    message: formData.get("message"),
  });
  if (!parsed.success) {
    return { ok: false, fieldErrors: fieldErrorsOf(parsed.error) };
  }

  const item = await prisma.item.findUnique({
    where: { id: parsed.data.itemId },
    include: { claims: { where: { applicantId: user.id }, select: { id: true } } },
  });
  if (!item) return { ok: false, formError: "该信息不存在或已被删除" };
  if (item.ownerId === user.id) {
    return { ok: false, formError: "不能认领自己发布的信息" };
  }
  if (item.status !== ITEM_STATUS.UNCLAIMED) {
    return { ok: false, formError: "该物品当前不可认领" };
  }
  if (item.claims.length > 0) {
    return { ok: false, formError: "你已经提交过认领申请，请等待发布者审核" };
  }

  await prisma.claim.create({
    data: {
      itemId: item.id,
      applicantId: user.id,
      message: parsed.data.message,
    },
  });

  revalidatePath(`/items/${item.id}`);
  revalidatePath("/me");
  return { ok: true, formError: "认领申请已提交，请等待发布者审核" };
}

/**
 * 发布者/管理员审核认领申请：
 * 通过 → 本条通过、同物品其余待审申请自动拒绝、物品置为已认领；
 * 拒绝 → 仅本条置为已拒绝。
 */
export async function reviewClaimAction(formData: FormData): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const claimId = Number(formData.get("claimId"));
  const decision = String(formData.get("decision"));
  if (!Number.isInteger(claimId) || claimId <= 0) return;
  if (decision !== "approve" && decision !== "reject") return;

  const claim = await prisma.claim.findUnique({
    where: { id: claimId },
    include: { item: true },
  });
  if (!claim) return;

  const isOwner = claim.item.ownerId === user.id;
  const isAdmin = user.role === "ADMIN";
  if (!isOwner && !isAdmin) return;
  if (!canReviewClaim(claim.status, claim.item.status)) return;

  if (decision === "approve") {
    if (!canTransitionItem(claim.item.status, ITEM_STATUS.CLAIMED)) return;
    await prisma.$transaction([
      prisma.claim.update({
        where: { id: claim.id },
        data: { status: CLAIM_STATUS.APPROVED, reviewedById: user.id },
      }),
      prisma.claim.updateMany({
        where: {
          itemId: claim.itemId,
          id: { not: claim.id },
          status: CLAIM_STATUS.PENDING,
        },
        data: { status: CLAIM_STATUS.REJECTED, reviewedById: user.id },
      }),
      prisma.item.update({
        where: { id: claim.itemId },
        data: { status: ITEM_STATUS.CLAIMED },
      }),
    ]);
  } else {
    await prisma.claim.update({
      where: { id: claim.id },
      data: { status: CLAIM_STATUS.REJECTED, reviewedById: user.id },
    });
  }

  revalidatePath("/");
  revalidatePath("/me");
  revalidatePath("/admin");
  revalidatePath(`/items/${claim.itemId}`);
}
