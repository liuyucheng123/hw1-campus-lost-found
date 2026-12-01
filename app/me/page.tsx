import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import {
  CLAIM_STATUS_LABEL,
  ITEM_STATUS_LABEL,
  type ClaimStatus,
  type ItemStatus,
} from "@/lib/constants";
import { formatDate, formatDateTime } from "@/lib/format";
import { CloseItemButton } from "@/app/components/CloseItemButton";
import { ItemStatusBadge } from "@/app/components/ItemCard";

export const dynamic = "force-dynamic";
export const metadata = { title: "我的" };

const CLAIM_BADGE: Record<string, string> = {
  PENDING: "badge amber",
  APPROVED: "badge green",
  REJECTED: "badge red",
};

export default async function MePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [items, claims] = await Promise.all([
    prisma.item.findMany({
      where: { ownerId: user.id },
      include: { category: true, _count: { select: { claims: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.claim.findMany({
      where: { applicantId: user.id },
      include: { item: { select: { id: true, title: true, status: true } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const pendingReceived = items.reduce(
    (sum, item) => sum + (item.status === "UNCLAIMED" ? item._count.claims : 0),
    0,
  );

  return (
    <>
      <section className="hero">
        <h1>我的</h1>
        <p>
          {user.name}（{user.studentNo}）
          {user.role === "ADMIN" ? " · 管理员" : ""}
        </p>
      </section>

      <section className="panel">
        <div className="panel-title">
          <h2>我发布的信息（{items.length}）</h2>
          <Link href="/publish" className="btn sm">
            发布新信息
          </Link>
        </div>
        {items.length === 0 ? (
          <p className="muted small">你还没有发布信息。</p>
        ) : (
          <ul className="list">
            {items.map((item) => (
              <li key={item.id} className="list-item">
                <div className="list-main">
                  <strong>
                    <Link href={`/items/${item.id}`}>{item.title}</Link>
                  </strong>
                  <span>
                    {item.category.name} · {formatDate(item.createdAt)} ·{" "}
                    {item._count.claims} 条认领申请
                  </span>
                </div>
                <div className="row">
                  <ItemStatusBadge status={item.status} />
                  {item.status !== "CLOSED" && <CloseItemButton itemId={item.id} />}
                </div>
              </li>
            ))}
          </ul>
        )}
        {pendingReceived > 0 && (
          <p className="muted small" style={{ marginTop: "0.8rem", marginBottom: 0 }}>
            提示：有 {pendingReceived} 条待审核的认领申请，进入对应信息详情页处理。
          </p>
        )}
      </section>

      <section className="panel">
        <div className="panel-title">
          <h2>我提交的认领（{claims.length}）</h2>
        </div>
        {claims.length === 0 ? (
          <p className="muted small">你还没有提交过认领申请。</p>
        ) : (
          <ul className="list">
            {claims.map((claim) => (
              <li key={claim.id} className="list-item">
                <div className="list-main">
                  <strong>
                    <Link href={`/items/${claim.item.id}`}>{claim.item.title}</Link>
                  </strong>
                  <span>{formatDateTime(claim.createdAt)} 提交</span>
                  <p className="small" style={{ margin: "0.3rem 0 0", color: "var(--muted)" }}>
                    物品状态：{ITEM_STATUS_LABEL[claim.item.status as ItemStatus] ?? claim.item.status}
                  </p>
                </div>
                <span className={CLAIM_BADGE[claim.status] ?? "badge"}>
                  {CLAIM_STATUS_LABEL[claim.status as ClaimStatus] ?? claim.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
