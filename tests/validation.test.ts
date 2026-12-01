import { describe, expect, it } from "vitest";
import {
  claimSchema,
  fieldErrorsOf,
  itemSchema,
  loginSchema,
  registerSchema,
} from "@/lib/validation";

describe("registerSchema", () => {
  const valid = {
    studentNo: "20230002",
    name: "王小明",
    password: "User@123456",
    confirmPassword: "User@123456",
  };

  it("接受合法输入并去除首尾空格", () => {
    const result = registerSchema.safeParse({ ...valid, studentNo: " 20230002 ", name: " 王小明 " });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.studentNo).toBe("20230002");
      expect(result.data.name).toBe("王小明");
    }
  });

  it("拒绝非数字学号", () => {
    const result = registerSchema.safeParse({ ...valid, studentNo: "abc12345" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(fieldErrorsOf(result.error).studentNo?.[0]).toContain("学号");
    }
  });

  it("拒绝不足 8 位的密码", () => {
    const result = registerSchema.safeParse({
      ...valid,
      password: "1234567",
      confirmPassword: "1234567",
    });
    expect(result.success).toBe(false);
  });

  it("拒绝两次密码不一致", () => {
    const result = registerSchema.safeParse({ ...valid, confirmPassword: "User@654321" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(fieldErrorsOf(result.error).confirmPassword?.[0]).toContain("不一致");
    }
  });
});

describe("loginSchema", () => {
  it("拒绝空密码", () => {
    const result = loginSchema.safeParse({ studentNo: "20230002", password: "" });
    expect(result.success).toBe(false);
  });
});

describe("itemSchema", () => {
  const validItem = {
    title: "图书馆拾到黑色雨伞",
    description: "黑色长柄雨伞，伞骨有一处轻微变形，手柄处缠着灰色胶带。",
    categoryId: "1",
    location: "东区图书馆三楼",
    happenedAt: "2026-11-01",
    contact: "微信：lostfound_wang",
    imageUrl: "",
  };

  it("接受合法输入并向数字转换 categoryId", () => {
    const result = itemSchema.safeParse(validItem);
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.categoryId).toBe(1);
  });

  it("拒绝过短的描述", () => {
    const result = itemSchema.safeParse({ ...validItem, description: "太短" });
    expect(result.success).toBe(false);
  });

  it("拒绝未来日期", () => {
    const future = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const result = itemSchema.safeParse({ ...validItem, happenedAt: future });
    expect(result.success).toBe(false);
  });

  it("拒绝非法图片地址", () => {
    const result = itemSchema.safeParse({ ...validItem, imageUrl: "not-a-url" });
    expect(result.success).toBe(false);
  });
});

describe("claimSchema", () => {
  it("接受合法认领说明", () => {
    const result = claimSchema.safeParse({ itemId: "3", message: "卡套背面有课程表贴纸" });
    expect(result.success).toBe(true);
  });

  it("拒绝过短的认领说明", () => {
    const result = claimSchema.safeParse({ itemId: "3", message: "我的" });
    expect(result.success).toBe(false);
  });
});
