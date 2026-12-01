import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

// 开发环境热更新时会重复执行模块，复用同一个客户端，避免连接数暴涨
if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
