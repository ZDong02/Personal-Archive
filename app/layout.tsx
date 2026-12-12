import type { Metadata, Viewport } from "next";
import { fontClassNames } from "@/lib/fonts";
import { loadSiteSettings } from "@/lib/content/data";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "light",
};

/** 站点名来自 site_settings（后台可改）；未配置时回落 fixtures 的默认名。 */
export async function generateMetadata(): Promise<Metadata> {
  const { siteName } = await loadSiteSettings();
  return {
    title: {
      default: siteName,
      template: `%s · ${siteName}`,
    },
    description: "私人生活档案：生活记录、摄影、日志、收藏与长期笔记。",
    robots: {
      index: false,
      follow: false,
    },
  };
}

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
