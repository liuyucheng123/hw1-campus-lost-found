import Link from "next/link";

type QueryParams = Record<string, string | undefined>;

function buildHref(params: QueryParams, page: number): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) search.set(key, value);
  }
  if (page > 1) search.set("page", String(page));
  const query = search.toString();
  return query ? `/?${query}` : "/";
}

export function Pagination({
  page,
  totalPages,
  params,
}: {
  page: number;
  totalPages: number;
  params: QueryParams;
}) {
  if (totalPages <= 1) return null;

  const pages = new Set<number>([1, totalPages, page - 1, page, page + 1]);
  const visible = [...pages]
    .filter((value) => value >= 1 && value <= totalPages)
    .sort((a, b) => a - b);

  return (
    <nav className="pagination" aria-label="分页">
      {page > 1 ? (
        <Link href={buildHref(params, page - 1)} rel="prev">
          上一页
        </Link>
      ) : (
        <span className="disabled">上一页</span>
      )}

      {visible.map((value, index) => {
        const previous = visible[index - 1];
        const showGap = previous !== undefined && value - previous > 1;
        return (
          <span key={value} className="row" style={{ gap: "0.4rem" }}>
            {showGap && <span className="disabled">…</span>}
            {value === page ? (
              <span className="current" aria-current="page">
                {value}
              </span>
            ) : (
              <Link href={buildHref(params, value)}>{value}</Link>
            )}
          </span>
        );
      })}

      {page < totalPages ? (
        <Link href={buildHref(params, page + 1)} rel="next">
          下一页
        </Link>
      ) : (
        <span className="disabled">下一页</span>
      )}
    </nav>
  );
}
