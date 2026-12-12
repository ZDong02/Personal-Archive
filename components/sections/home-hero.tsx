import Image from "next/image";
import Link from "next/link";
import { Display } from "@/components/primitives/display";
import type { ContentImage, SiteInfo } from "@/lib/content/types";

/**
 * HOME HERO（6.1 / L1）。
 * 构图：整幅 bleed 主视觉（EX-2，object-fit: cover），文字块以 paper 实色底块贴左下，
 * 保证 ≥4.5:1 的局部对比（4.7.2）；距底 20 / 40 / 64px（14.2）。
 * 间距档：A。首屏 min-height: 100dvh，最低 640px。
 */
export function HomeHero({ site, image }: { site: SiteInfo; image?: ContentImage }) {
  return (
    <section
      aria-labelledby="hero-title"
      className="hero-screen hero-bottom relative flex flex-col justify-end bg-paper-alt"
    >
      {image ? (
        <Image
          src={image.src}
          alt=""
          fill
          sizes="100vw"
          preload
          fetchPriority="high"
          loading="eager"
          unoptimized={image.unoptimized}
          className="object-cover"
        />
      ) : null}

      <div className="page-container relative">
        <div className="grid-editorial items-end">
          <div className="col-span-4 bg-paper p-6 md:col-span-6 md:p-8 lg:col-span-5">
            <Display as="h1" size="display-1" id="hero-title">
              {site.name}
            </Display>
            <p className="measure mt-6 text-body-lg text-ink">{site.intro}</p>
            <Link
              href="/journal"
              className="mt-8 inline-flex min-h-11 items-center text-small text-accent-text underline decoration-1 underline-offset-4 transition-colors hover:text-ink"
            >
              查看最新日志
            </Link>
          </div>
        </div>
      </div>

      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-rule" />
    </section>
  );
}
