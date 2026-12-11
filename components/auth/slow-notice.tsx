"use client";

import { useEffect, useState } from "react";

/** 单请求超过 8s 时的一行提示（7.2）。 */
export function SlowNotice() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(true), 8000);
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return <p className="text-small text-ink-muted">网络较慢，请稍候</p>;
}
