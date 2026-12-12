import Image from "next/image";
import { Camera } from "lucide-react";
import type { ImageSlot } from "@/lib/data";
import { cn } from "@/lib/utils";

type Ratio = "16/9" | "4/3" | "3/2" | "1/1" | "3/4" | "21/9";

const ratioClass: Record<Ratio, string> = {
  "16/9": "aspect-video",
  "4/3": "aspect-[4/3]",
  "3/2": "aspect-[3/2]",
  "1/1": "aspect-square",
  "3/4": "aspect-[3/4]",
  "21/9": "aspect-[21/9]",
};

type Props = {
  image: ImageSlot;
  ratio?: Ratio;
  className?: string;
  /** 親要素いっぱいに広げる（ratio を無視） */
  fill?: boolean;
  priority?: boolean;
  sizes?: string;
  /** プレースホルダーのラベルを小さく表示 */
  compact?: boolean;
};

/**
 * 写真枠。`image.src` があれば写真を表示し、無ければ
 * 「どの写真を入れるべきか」が分かるラベル付きプレースホルダーを表示します。
 */
export default function SmartImage({
  image,
  ratio = "16/9",
  className,
  fill,
  priority,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  compact,
}: Props) {
  const wrapper = cn(
    "overflow-hidden",
    fill ? "absolute inset-0" : cn("relative", ratioClass[ratio]),
    className,
  );

  if (image.src) {
    return (
      <div className={wrapper}>
        <Image src={image.src} alt={image.alt} fill priority={priority} sizes={sizes} className="object-cover" />
      </div>
    );
  }

  return (
    <div role="img" aria-label={image.alt} className={cn(wrapper, "placeholder-pattern")}>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center text-nezumi-dark/80">
        <Camera className={compact ? "h-5 w-5" : "h-7 w-7"} strokeWidth={1.5} aria-hidden />
        <p className={cn("max-w-[28ch] leading-snug", compact ? "text-[10px]" : "text-xs")}>{image.alt}</p>
        {!compact && (
          <span className="rounded-full border border-nezumi/30 px-2 py-0.5 font-display text-[10px] tracking-widest text-nezumi">
            PHOTO {ratio.replace("/", ":")}
          </span>
        )}
      </div>
    </div>
  );
}
