import type { Metadata, Viewport } from "next";
import { fontClassNames } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Personal Archive",
    template: "%s · Personal Archive",
  },
  description: "私人生活档案：生活记录、摄影、日志、收藏与长期笔记。",
  robots: {
    index: false,
    follow: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-CN" className={fontClassNames}>
      <body>
        <a href="#main" className="skip-link text-small">
          跳到主要内容
        </a>
        {children}
      </body>
    </html>
  );
}
