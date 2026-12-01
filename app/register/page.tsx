import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { RegisterForm } from "@/app/components/AuthForms";

export const dynamic = "force-dynamic";
export const metadata = { title: "注册" };

export default async function RegisterPage() {
  const user = await getCurrentUser();
  if (user) redirect("/");

  return (
    <div style={{ maxWidth: 620, margin: "0 auto" }}>
      <section className="hero">
        <h1>注册</h1>
        <p>注册后即可发布失物、拾物信息并提交认领申请。学号仅用于登录与联系，页面展示时会脱敏。</p>
      </section>
      <section className="panel">
        <RegisterForm />
      </section>
    </div>
  );
}
