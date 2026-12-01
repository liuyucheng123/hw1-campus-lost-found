"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { canTransitionItem } from "@/lib/status";
import { ITEM_STATUS } from "@/lib/constants";
import { fieldErrorsOf, itemSchema, type FormState } from "@/lib/validation";

export async function createItemAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, formError: "请先登录后再发布信息" };
  }

  const parsed = itemSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    categoryId: formData.get("categoryId"),
    location: formData.get("location"),
    happenedAt: formData.get("happenedAt"),
    contact: formData.get("contact"),
    imageUrl: formData.get("imageUrl") ?? "",
  });

  if (!parsed.success) {
    return { ok: false, fieldErrors: fieldErrorsOf(parsed.error) };
  }

  const category = await prisma.category.findUnique({
    where: { id: parsed.data.categoryId },
  });
  if (!category) {
    return { ok: false, fieldErrors: { categoryId: ["分类不存在，请重新选择"] } };
  }

  const item = await prisma.item.create({
    data: {
      title: parsed.data.title,
      description: parsed.data.description,
      categoryId: category.id,
      location: parsed.data.location,
      happenedAt: new Date(`${parsed.data.happenedAt}T12:00:00+08:00`),
      contact: parsed.data.contact,
      imageUrl: parsed.data.imageUrl ? parsed.data.imageUrl : null,
      ownerId: user.id,
    },
  });

  revalidatePath("/");
  revalidatePath("/me");
  redirect(`/items/${item.id}`);
}

/** 发布者或管理员关闭信息；不满足条件时静默忽略，避免暴露内部状态 */
export async function closeItemAction(formData: FormData): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const itemId = Number(formData.get("itemId"));
  if (!Number.isInteger(itemId) || itemId <= 0) return;

  const item = await prisma.item.findUnique({ where: { id: itemId } });
  if (!item) return;

  const isOwner = item.ownerId === user.id;
  const isAdmin = user.role === "ADMIN";
  if (!isOwner && !isAdmin) return;
  if (!canTransitionItem(item.status, ITEM_STATUS.CLOSED)) return;

  await prisma.item.update({
    where: { id: itemId },
    data: { status: ITEM_STATUS.CLOSED },
  });

  revalidatePath("/");
  revalidatePath("/me");
  revalidatePath("/admin");
  revalidatePath(`/items/${itemId}`);
}
