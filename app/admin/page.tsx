import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { CloseItemButton } from "@/app/components/CloseItemButton";
import { ItemStatusBadge } from "@/app/components/ItemCard";

export const dynamic = "force-dynamic";
export const metadata = { title: "管理后台" };

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") notFound();

  const [users, items, claimCount] = await Promise.all([
    prisma.user.findMany({
      select: {
        id: true,
        studentNo: true,
        name: true,
        role: true,
        createdAt: true,
        _count: { select: { items: true, claims: true } },
      },
      orderBy: { id: "asc" },
    }),
    prisma.item.findMany({
      take: 50,
      include: { owner: { select: { name: true, studentNo: true } }, category: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.claim.count(),
  ]);

  return (
    <>
      <section className="hero">
        <h1>管理后台</h1>
        <p>
          仅管理员可见。可关闭违规或过期的信息；普通用户的越权访问会返回 404。
        </p>
      </section>

      <div className="row" style={{ marginBottom: "1rem" }}>
        <span className="badge">用户 {users.length}</span>
        <span className="badge">信息 {items.length}</span>
        <span className="badge">认领申请 {claimCount}</span>
      </div>

      <section className="panel">
        <div className="panel-title">
          <h2>用户</h2>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>学号</th>
                <th>姓名</th>
                <th>角色</th>
                <th>发布数</th>
                <th>认领数</th>
                <th>注册时间</th>
              </tr>
            </thead>
            <tbody>
              {users.map((row) => (
                <tr key={row.id}>
                  <td>{row.studentNo}</td>
                  <td>{row.name}</td>
                  <td>{row.role === "ADMIN" ? "管理员" : "普通用户"}</td>
                  <td>{row._count.items}</td>
                  <td>{row._count.claims}</td>
                  <td>{formatDate(row.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <div className="panel-title">
          <h2>最近信息（最多 50 条）</h2>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>标题</th>
                <th>分类</th>
                <th>发布者</th>
                <th>状态</th>
                <th>发布时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <Link href={`/items/${item.id}`}>{item.title}</Link>
                  </td>
                  <td>{item.category.name}</td>
                  <td>{item.owner.name}</td>
                  <td>
                    <ItemStatusBadge status={item.status} />
                  </td>
                  <td>{formatDate(item.createdAt)}</td>
                  <td>
                    {item.status !== "CLOSED" ? (
                      <CloseItemButton itemId={item.id} label="关闭" />
                    ) : (
                      <span className="muted small">已关闭</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
