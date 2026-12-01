import Link from "next/link";
import type { Item, Category } from "@prisma/client";
import { ITEM_STATUS_LABEL, type ItemStatus } from "@/lib/constants";
import { formatDate } from "@/lib/format";

type ItemWithCategory = Item & { category: Category };

const BADGE_CLASS: Record<string, string> = {
  UNCLAIMED: "badge",
  CLAIMED: "badge green",
  CLOSED: "badge gray",
};

export function ItemStatusBadge({ status }: { status: string }) {
  const label = ITEM_STATUS_LABEL[status as ItemStatus] ?? status;
  return <span className={BADGE_CLASS[status] ?? "badge"}>{label}</span>;
}

export function ItemCard({ item }: { item: ItemWithCategory }) {
  return (
    <Link href={`/items/${item.id}`} className="item-card">
      <div className="row">
        <span className="badge amber">{item.category.name}</span>
        <ItemStatusBadge status={item.status} />
      </div>
      <h3>{item.title}</h3>
      <p>{item.description}</p>
      <div className="item-meta">
        <span>{item.location}</span>
        <span>{formatDate(item.happenedAt)}</span>
      </div>
    </Link>
  );
}
