"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="empty">
      <h1 style={{ fontSize: "1.4rem" }}>页面出错了</h1>
      <p className="small">可能是数据库未初始化或服务暂时不可用，请稍后重试。</p>
      <button type="button" className="btn" onClick={() => reset()}>
        重试
      </button>
    </div>
  );
}
