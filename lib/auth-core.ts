import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";

const SESSION_SECRET =
  process.env.SESSION_SECRET ?? "dev-only-secret-please-change-me";

const key = new TextEncoder().encode(SESSION_SECRET);

export const SESSION_COOKIE = "lof_session";
export const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function signSessionToken(userId: number): Promise<string> {
  return new SignJWT({ uid: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(key);
}

/** 校验会话令牌，成功返回用户 id，失败返回 null（不抛出异常） */
export async function readSessionToken(token: string): Promise<number | null> {
  try {
    const { payload } = await jwtVerify(token, key);
    const uid = Number(payload.uid);
    return Number.isInteger(uid) && uid > 0 ? uid : null;
  } catch {
    return null;
  }
}
