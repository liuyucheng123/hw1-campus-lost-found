import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { CLAIM_STATUS_LABEL, type ClaimStatus } from "@/lib/constants";
import { formatDate, formatDateTime, maskStudentNo } from "@/lib/format";
import { ClaimForm } from "@/app/components/ClaimForm";
import { CloseItemButton } from "@/app/components/CloseItemButton";
import { ItemStatusBadge } from "@/app/components/ItemCard";
import { ReviewClaimButtons } from "@/app/components/ReviewClaimButtons";

export const dynamic = "force-dynamic";

const CLAIM_BADGE: Record<string, string> = {
  PENDING: "badge amber",
  APPROVED: "badge green",
  REJECTED: "badge red",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const item = await prisma.item.findUnique({
    where: { id: Number(id) || 0 },
    select: { title: true },
  });
  return { title: item?.title ?? "信息不存在" };
}

export default async function ItemDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const itemId = Number(id);
  if (!Number.isInteger(itemId) || itemId <= 0) notFound();

  const item = await prisma.item.findUnique({
    where: { id: itemId },
    include: {
      category: true,
      owner: { select: { id: true, name: true, studentNo: true } },
      claims: {
        orderBy: { createdAt: "desc" },
        include: { applicant: { select: { id: true, name: true, studentNo: true } } },
      },
    },
  });
  if (!item) notFound();

  const viewer = await getCurrentUser();
  const isOwner = viewer?.id === item.ownerId;
  const isAdmin = viewer?.role === "ADMIN";
  const myClaim = viewer ? item.claims.find((claim) => claim.applicantId === viewer.id) : undefined;
  const canReview = isOwner || isAdmin;
  const pendingCount = item.claims.filter((claim) => claim.status === "PENDING").length;
  const canClaim =
    Boolean(viewer) &&
    !isOwner &&
    !myClaim &&
    item.status === "UNCLAIMED";

  return (
    <>
      <p className="small" style={{ marginBottom: "0.8rem" }}>
        <Link href="/">← 返回信息列表</Link>
      </p>

      <article className="panel">
        <div className="detail-head">
          <div>
            <div className="row" style={{ marginBottom: "0.4rem" }}>
              <span className="badge amber">{item.category.name}</span>
              <ItemStatusBadge status={item.status} />
              {isOwner && <span className="badge gray">我发布的</span>}
            </div>
            <h1>{item.title}</h1>
          </div>
          {(isOwner || isAdmin) && item.status !== "CLOSED" && (
            <CloseItemButton itemId={item.id} />
          )}
        </div>

        {item.imageUrl && (
          // 用户提供的外链图片，直接用原生 img，避免 next/image 对外域配置的依赖
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.imageUrl}
            alt={item.title}
            style={{
              width: "100%",
              maxHeight: 360,
              objectFit: "cover",
              borderRadius: 10,
              marginTop: "1rem",
            }}
          />
        )}

        <p className="detail-desc">{item.description}</p>

        <dl className="detail-meta">
          <div>
            <dt>地点</dt>
            <dd>{item.location}</dd>
          </div>
          <div>
            <dt>日期</dt>
            <dd>{formatDate(item.happenedAt)}</dd>
          </div>
          <div>
            <dt>发布者</dt>
            <dd>
              {item.owner.name}
              <span className="muted small">（{maskStudentNo(item.owner.studentNo)}）</span>
            </dd>
          </div>
          <div>
            <dt>联系方式</dt>
            <dd>{item.contact}</dd>
          </div>
          <div>
            <dt>发布时间</dt>
            <dd>{formatDateTime(item.createdAt)}</dd>
          </div>
          <div>
            <dt>认领申请</dt>
            <dd>{item.claims.length} 条</dd>
          </div>
        </dl>
      </article>

      {(isOwner || isAdmin) && (
        <section className="panel">
          <div className="panel-title">
            <h2>认领申请（{pendingCount} 条待审核）</h2>
          </div>
          {item.claims.length === 0 ? (
            <p className="muted small">还没有人提交认领申请。</p>
          ) : (
            <ul className="list">
              {item.claims.map((claim) => (
                <li key={claim.id} className="list-item">
                  <div className="list-main">
                    <strong>
                      {claim.applicant.name}
                      <span className="muted small">
                        （{maskStudentNo(claim.applicant.studentNo)}）
                      </span>
                    </strong>
                    <span>{formatDateTime(claim.createdAt)}</span>
                    <p style={{ margin: "0.35rem 0 0" }}>{claim.message}</p>
                  </div>
                  <div className="row">
                    <span className={CLAIM_BADGE[claim.status] ?? "badge"}>
                      {CLAIM_STATUS_LABEL[claim.status as ClaimStatus] ?? claim.status}
                    </span>
                    {claim.status === "PENDING" && item.status === "UNCLAIMED" && (
                      <ReviewClaimButtons claimId={claim.id} />
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
          <p className="muted small" style={{ marginTop: "0.8rem", marginBottom: 0 }}>
            通过某条申请后，其余待审核申请会自动拒绝，物品状态变为“已认领”。
          </p>
        </section>
      )}

      {!isOwner && (
        <section className="panel">
          <div className="panel-title">
            <h2>这是你的物品吗？</h2>
          </div>
          {!viewer && (
            <p className="muted">
              请先 <Link href="/login">登录</Link>，再提交认领申请。
            </p>
          )}
          {viewer && myClaim && (
            <p className="alert">
              你已提交过认领申请，当前状态：
              {CLAIM_STATUS_LABEL[myClaim.status as ClaimStatus] ?? myClaim.status}。
            </p>
          )}
          {viewer && !myClaim && item.status !== "UNCLAIMED" && (
            <p className="muted">该物品当前状态为“{item.status === "CLAIMED" ? "已认领" : "已关闭"}”，暂不接受新的认领。</p>
          )}
          {canClaim && <ClaimForm itemId={item.id} />}
        </section>
      )}
    </>
  );
}
