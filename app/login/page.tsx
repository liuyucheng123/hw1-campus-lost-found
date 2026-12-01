import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { LoginForm } from "@/app/components/AuthForms";

export const dynamic = "force-dynamic";
export const metadata = { title: "登录" };

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) redirect("/");

  return (
    <div style={{ maxWidth: 460, margin: "0 auto" }}>
      <section className="hero">
        <h1>登录</h1>
        <p>使用学号与密码登录，发布信息、提交或审核认领申请。</p>
      </section>
      <section className="panel">
        <LoginForm />
        <p className="muted small" style={{ marginTop: "1rem", marginBottom: 0 }}>
          演示账号：学号 <code>20230002</code>，密码 <code>User@123456</code>；
          管理员：学号 <code>20230001</code>，密码 <code>Admin@123456</code>。
          也可以直接注册新账号。
        </p>
      </section>
    </div>
  );
}
