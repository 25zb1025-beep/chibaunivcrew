import { cn } from "@/lib/utils";

/** 水面を表すアニメーション付きの波形SVG */
export default function Wave({ className, fill = "var(--surface-base)", slow }: { className?: string; fill?: string; slow?: boolean }) {
  const path =
    "M0 40 C 120 10, 240 70, 360 40 S 600 10, 720 40 S 960 70, 1080 40 S 1320 10, 1440 40 V80 H0 Z";
  return (
    <div className={cn("pointer-events-none overflow-hidden", className)} aria-hidden>
      <svg
        className={cn("block h-full w-[200%]", slow ? "animate-wave-slow" : "animate-wave")}
        viewBox="0 0 2880 80"
        preserveAspectRatio="none"
      >
        <path d={path} fill={fill} />
        <path d={path} fill={fill} transform="translate(1440 0)" />
      </svg>
    </div>
  );
}
