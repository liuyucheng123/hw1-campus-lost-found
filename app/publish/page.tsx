import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { PublishForm } from "@/app/components/PublishForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "发布信息" };

export default async function PublishPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const categories = await prisma.category.findMany({ orderBy: { id: "asc" } });

  return (
    <>
      <section className="hero">
        <h1>发布信息</h1>
        <p>请尽量写清物品特征与拾得、遗失地点，方便对方核对。发布后可随时关闭。</p>
      </section>

      <section className="panel">
        <PublishForm categories={categories} />
      </section>
    </>
  );
}
