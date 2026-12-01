import { z } from "zod";
import type { FormState } from "@/lib/form-state";

export type { FormState } from "@/lib/form-state";

export const ITEM_STATUS_VALUES = ["UNCLAIMED", "CLAIMED", "CLOSED"] as const;
export const CLAIM_STATUS_VALUES = ["PENDING", "APPROVED", "REJECTED"] as const;

export const registerSchema = z
  .object({
    studentNo: z
      .string()
      .trim()
      .regex(/^\d{8,12}$/, "学号应为 8-12 位数字"),
    name: z
      .string()
      .trim()
      .min(2, "姓名至少 2 个字符")
      .max(20, "姓名最多 20 个字符"),
    password: z
      .string()
      .min(8, "密码至少 8 位")
      .max(64, "密码最多 64 位"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "两次输入的密码不一致",
  });

export const loginSchema = z.object({
  studentNo: z.string().trim().min(1, "请输入学号"),
  password: z.string().min(1, "请输入密码"),
});

export const itemSchema = z.object({
  title: z
    .string()
    .trim()
    .min(4, "标题至少 4 个字符")
    .max(60, "标题最多 60 个字符"),
  description: z
    .string()
    .trim()
    .min(10, "描述至少 10 个字符，写清外观、特征更利于核对")
    .max(600, "描述最多 600 个字符"),
  categoryId: z.coerce.number().int().positive("请选择分类"),
  location: z
    .string()
    .trim()
    .min(2, "请填写拾得或遗失地点")
    .max(40, "地点最多 40 个字符"),
  happenedAt: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "日期格式应为 YYYY-MM-DD")
    .refine((value) => !Number.isNaN(Date.parse(value)), "日期不合法")
    .refine(
      (value) => Date.parse(value) <= Date.now() + 24 * 60 * 60 * 1000,
      "日期不能晚于今天",
    ),
  contact: z
    .string()
    .trim()
    .min(5, "联系方式至少 5 个字符")
    .max(40, "联系方式最多 40 个字符"),
  imageUrl: z
    .union([z.literal(""), z.string().url("图片地址需为合法 URL")])
    .optional(),
});

export const claimSchema = z.object({
  itemId: z.coerce.number().int().positive("物品编号不合法"),
  message: z
    .string()
    .trim()
    .min(5, "请多描述一些物品特征，便于发布者核对")
    .max(200, "说明最多 200 个字符"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ItemInput = z.infer<typeof itemSchema>;
export type ClaimInput = z.infer<typeof claimSchema>;

/** 把 ZodError 压平成「字段 → 错误信息数组」，便于表单逐项回显 */
export function fieldErrorsOf(error: z.ZodError): Record<string, string[]> {
  const flattened = error.flatten().fieldErrors;
  const result: Record<string, string[]> = {};
  for (const [field, messages] of Object.entries(flattened)) {
    if (messages && messages.length > 0) result[field] = messages;
  }
  return result;
}
