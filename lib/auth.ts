import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  readSessionToken,
  signSessionToken,
} from "@/lib/auth-core";
import type { Role } from "@/lib/constants";

export type SessionUser = {
  id: number;
  studentNo: string;
  name: string;
  role: Role;
};

export async function createSession(userId: number): Promise<void> {
  const token = await signSessionToken(userId);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

/** 读取当前登录用户；未登录或令牌失效均返回 null */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const userId = await readSessionToken(token);
  if (userId === null) return null;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, studentNo: true, name: true, role: true },
  });
  return user ? (user as SessionUser) : null;
}
