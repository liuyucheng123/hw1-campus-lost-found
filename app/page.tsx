import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { isItemStatus } from "@/lib/status";
import { PAGE_SIZE } from "@/lib/constants";
import { ItemCard } from "@/app/components/ItemCard";
import { SearchFilters } from "@/app/components/SearchFilters";
import { Pagination } from "@/app/components/Pagination";

export const dynamic = "force-dynamic";

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;

  const q = first(sp.q).trim().slice(0, 50);
  const categorySlug = first(sp.category).trim();
  const statusRaw = first(sp.status);
  const status = isItemStatus(statusRaw) ? statusRaw : "";
  const rawPage = Number(first(sp.page));
  const requestedPage = Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1;

  const where: Prisma.ItemWhereInput = {};
  if (q) {
    where.OR = [
      { title: { contains: q } },
      { description: { contains: q } },
      { location: { contains: q } },
    ];
  }
  if (categorySlug) where.category = { slug: categorySlug };
  if (status) where.status = status;

  const [categories, total, unclaimedTotal] = await Promise.all([
    prisma.category.findMany({ orderBy: { id: "asc" } }),
    prisma.item.count({ where }),
    prisma.item.count({ where: { status: "UNCLAIMED" } }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(requestedPage, totalPages);

  const items = await prisma.item.findMany({
    where,
    include: { category: true },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
  });

  return (
    <>
      <section className="hero">
        <h1>校园失物招领</h1>
        <p>
          捡到东西、丢了东西，都在这里登记。信息越准确，越容易物归原主。当前共有{" "}
          <strong>{unclaimedTotal}</strong> 条待认领信息。
        </p>
      </section>

      <SearchFilters
        categories={categories}
        q={q}
        category={categorySlug}
        status={status}
      />

      <div className="row" style={{ marginBottom: "0.9rem" }}>
        <h2 style={{ margin: 0, fontSize: "1.1rem" }}>信息列表</h2>
        <span className="spacer" />
        <span className="muted small">共 {total} 条结果</span>
      </div>

      {items.length > 0 ? (
        <div className="item-grid">
          {items.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <div className="empty">
          <p style={{ marginBottom: "0.6rem" }}>没有找到符合条件的信息。</p>
          <p className="small">可以试试缩短关键词、切换分类，或者直接发布一条新信息。</p>
        </div>
      )}

      <Pagination
        page={page}
        totalPages={totalPages}
        params={{ q, category: categorySlug, status }}
      />
    </>
  );
}
