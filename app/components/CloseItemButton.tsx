import { closeItemAction } from "@/app/actions/items";

export function CloseItemButton({
  itemId,
  label = "关闭信息",
}: {
  itemId: number;
  label?: string;
}) {
  return (
    <form action={closeItemAction}>
      <input type="hidden" name="itemId" value={itemId} />
      <button type="submit" className="btn secondary sm">
        {label}
      </button>
    </form>
  );
}
