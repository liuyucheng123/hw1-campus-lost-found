"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/auth-core";
import { createSession, destroySession } from "@/lib/auth";
import {
  fieldErrorsOf,
  loginSchema,
  registerSchema,
  type FormState,
} from "@/lib/validation";

export async function registerAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = registerSchema.safeParse({
    studentNo: formData.get("studentNo"),
    name: formData.get("name"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return { ok: false, fieldErrors: fieldErrorsOf(parsed.error) };
  }

  const { studentNo, name, password } = parsed.data;
  const existing = await prisma.user.findUnique({ where: { studentNo } });
  if (existing) {
    return { ok: false, fieldErrors: { studentNo: ["该学号已注册，请直接登录"] } };
  }

  const user = await prisma.user.create({
    data: { studentNo, name, passwordHash: await hashPassword(password) },
  });

  await createSession(user.id);
  redirect("/");
}

export async function loginAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = loginSchema.safeParse({
    studentNo: formData.get("studentNo"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { ok: false, fieldErrors: fieldErrorsOf(parsed.error) };
  }

  const user = await prisma.user.findUnique({
    where: { studentNo: parsed.data.studentNo },
  });

  // 统一错误提示，不暴露“账号是否存在”
  if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
    return { ok: false, formError: "学号或密码不正确" };
  }

  await createSession(user.id);
  redirect("/");
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/");
}
