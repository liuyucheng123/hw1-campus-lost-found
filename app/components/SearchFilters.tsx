import type { Category } from "@prisma/client";
import { ITEM_STATUS_LABEL } from "@/lib/constants";

export function SearchFilters({
  categories,
  q,
  category,
  status,
}: {
  categories: Category[];
  q: string;
  category: string;
  status: string;
}) {
  return (
    <form className="filters" method="get" action="/">
      <div className="field search">
        <label htmlFor="q">关键词</label>
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={q}
          placeholder="搜索标题、描述或地点"
          maxLength={50}
        />
      </div>
      <div className="field">
        <label htmlFor="category">分类</label>
        <select id="category" name="category" defaultValue={category}>
          <option value="">全部分类</option>
          {categories.map((item) => (
            <option key={item.id} value={item.slug}>
              {item.name}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="status">状态</label>
        <select id="status" name="status" defaultValue={status}>
          <option value="">全部状态</option>
          {Object.entries(ITEM_STATUS_LABEL).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <button type="submit" className="btn">
        筛选
      </button>
    </form>
  );
}
