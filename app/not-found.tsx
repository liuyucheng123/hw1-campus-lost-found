import Link from "next/link";

export default function NotFound() {
  return (
    <div className="empty">
      <h1 style={{ fontSize: "1.4rem" }}>页面或信息不存在</h1>
      <p>链接可能已失效，或该信息已被删除、关闭。</p>
      <Link href="/" className="btn" style={{ marginTop: "0.4rem" }}>
        返回首页
      </Link>
    </div>
  );
}
