import Image from "next/image";
import { cn } from "@/lib/utils/cn";
import { Caption } from "./caption";

const ratioClass = {
  "4/5": "aspect-[4/5]",
  "3/2": "aspect-[3/2]",
  "1/1": "aspect-[1/1]",
  "2/3": "aspect-[2/3]",
  "16/9": "aspect-[16/9]",
  "4/3": "aspect-[4/3]",
  "3/4": "aspect-[3/4]",
} as const;

export type FigureRatio = keyof typeof ratioClass;

const portraitRatios: FigureRatio[] = ["4/5", "2/3", "3/4"];

export interface FigureImage {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** /media/[id] 私有出口图片需绕过优化器。 */
  unoptimized?: boolean;
}

interface FigureProps {
  ratio: FigureRatio;
  caption: string;
  image?: FigureImage;
  /** contain（默认）尊重原始比例；cover 仅用于 EX-2 / EX-5 登记的裁切场景。 */
  fit?: "contain" | "cover";
  sizes?: string;
  lcp?: boolean;
  plate?: string;
  /** auto：竖图 ≥lg 图注右置；below：强制下方。 */
  captionSide?: "auto" | "below";
  className?: string;
}

/**
 * 图片与图注（4.5 / 4.7.4）。
 * 有真实影像时用 next/image 输出 srcset；无影像时渲染 paper-alt 纸面板并预留比例。
 * 默认 object-contain：框架比例是版式槽位，照片保持原始比例，不被裁切。
 */
export function Figure({
  ratio,
  caption,
  image,
  fit = "contain",
  sizes = "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw",
  lcp = false,
  plate,
  captionSide = "auto",
  className,
}: FigureProps) {
  const portrait = portraitRatios.includes(ratio);
  const rightCaption = captionSide === "auto" && portrait;

  return (
    <figure
      className={cn(rightCaption ? "lg:flex lg:items-start lg:gap-3" : undefined, className)}
    >
      <div
        className={cn(
          "archive-plate w-full",
          ratioClass[ratio],
          rightCaption && "lg:min-w-0 lg:flex-1",
        )}
      >
        {image ? (
          <Image
            src={image.src}
            alt={image.alt}
            width={image.width}
            height={image.height}
            sizes={sizes}
            loading={lcp ? "eager" : "lazy"}
            fetchPriority={lcp ? "high" : undefined}
            preload={lcp || undefined}
            unoptimized={image.unoptimized}
            className={cn(
              "absolute inset-0 h-full w-full",
              fit === "cover" ? "object-cover" : "object-contain",
            )}
          />
        ) : null}
        {!image && plate ? (
          <span className="plate-mark text-label uppercase">{plate}</span>
        ) : null}
      </div>
      {caption ? (
        <Caption className={cn(rightCaption && "lg:mt-0 lg:max-w-[20em] lg:shrink-0")}>
          {caption}
        </Caption>
      ) : null}
    </figure>
  );
}
