import Image from "next/image";
import type { ReactNode } from "react";

const AUTH_IMAGE = {
  src: "/demo/photos/ponto-cho.jpg",
  alt: "挂着灯笼的窄巷",
  width: 960,
  height: 1280,
};

/** 认证页 5 / 7 分栏（7.2）：左 5 栏全高照片（EX-2），右 7 栏表单左对齐、最大 34em。 */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main id="main" className="min-h-dvh lg:grid lg:grid-cols-12">
      <div className="relative h-[40dvh] min-h-60 lg:col-span-5 lg:h-auto lg:min-h-dvh">
        <Image
          src={AUTH_IMAGE.src}
          alt={AUTH_IMAGE.alt}
          fill
          sizes="(min-width: 1024px) 42vw, 100vw"
          preload
          fetchPriority="high"
          loading="eager"
          className="object-cover"
        />
      </div>

      <div className="lg:col-span-7">
        <div className="auth-pad flex min-h-full flex-col justify-center py-12 lg:py-16">
          <div className="measure w-full">{children}</div>
        </div>
      </div>
    </main>
  );
}
