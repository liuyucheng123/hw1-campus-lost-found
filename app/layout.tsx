import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { logoutAction } from "@/app/actions/auth";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "校园失物招领",
    template: "%s | 校园失物招领",
  },
  description: "校园失物招领平台：发布拾物与失物信息，搜索、认领与审核一站完成。",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  return (
    <html lang="zh-CN">
      <body>
        <header className="site-header">
          <div className="container header-inner">
            <Link href="/" className="brand">
              <span className="brand-mark">拾</span>
              <span className="brand-text">
                校园失物招领
                <small>Lost &amp; Found</small>
              </span>
            </Link>
            <nav className="site-nav" aria-label="主导航">
              <Link href="/">全部信息</Link>
              <Link href="/publish">发布信息</Link>
              {user ? (
                <>
                  <Link href="/me">我的</Link>
                  {user.role === "ADMIN" && <Link href="/admin">管理</Link>}
                </>
              ) : (
                <>
                  <Link href="/login">登录</Link>
                  <Link href="/register">注册</Link>
                </>
              )}
            </nav>
            <div className="row small">
              {user ? (
                <>
                  <span className="muted">
                    {user.name}
                    {user.role === "ADMIN" ? "（管理员）" : ""}
                  </span>
                  <form action={logoutAction}>
                    <button type="submit" className="btn ghost sm">
                      退出
                    </button>
                  </form>
                </>
              ) : (
                <span className="muted">未登录</span>
              )}
            </div>
          </div>
        </header>
        <main className="container page">{children}</main>
        <footer className="site-footer">
          <div className="container">
            <p>Internet应用开发 · 作业1 · Next.js + Prisma + SQLite</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
