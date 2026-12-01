import { describe, expect, it } from "vitest";
import { hashPassword, readSessionToken, signSessionToken, verifyPassword } from "@/lib/auth-core";

describe("密码哈希", () => {
  it("哈希后可以校验原密码", async () => {
    const hash = await hashPassword("User@123456");
    expect(hash).not.toBe("User@123456");
    expect(await verifyPassword("User@123456", hash)).toBe(true);
  });

  it("错误密码校验失败", async () => {
    const hash = await hashPassword("User@123456");
    expect(await verifyPassword("wrong-password", hash)).toBe(false);
  });
});

describe("会话令牌", () => {
  it("签发后可以读回用户 id", async () => {
    const token = await signSessionToken(42);
    expect(await readSessionToken(token)).toBe(42);
  });

  it("被篡改的令牌返回 null 而不是抛错", async () => {
    const token = await signSessionToken(42);
    const tampered = `${token.slice(0, -2)}xx`;
    expect(await readSessionToken(tampered)).toBeNull();
  });

  it("乱码令牌返回 null", async () => {
    expect(await readSessionToken("not-a-jwt")).toBeNull();
  });
});
