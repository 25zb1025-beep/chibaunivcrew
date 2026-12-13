"use client";

import { useState } from "react";
import { Check, Link2, Share2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLang } from "./LanguageProvider";

/** LINE 公式風の吹き出しアイコン */
function LineIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314" />
    </svg>
  );
}

/** X（旧Twitter）ロゴアイコン */
function XIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

/**
 * 記事共有コンポーネント。
 * - compact: 記事ヒーロー上部など用のコンパクト共有ボタン（共有マーク付き）
 * - card: 記事末尾用のフル共有パネル（ワンタップ共有 / LINEで送る / Xでシェア / URLコピー）
 */
export default function ShareBar({
  title,
  url,
  variant = "card",
  className,
}: {
  title?: string;
  url?: string;
  variant?: "compact" | "card" | "footer";
  className?: string;
}) {
  const { isEn } = useLang();
  const [copied, setCopied] = useState(false);

  const siteLabel = isEn ? "Chiba University Rowing Club" : "千葉大学体育会漕艇部";
  const defaultTitle = isEn
    ? "Chiba University Rowing Club Official Website"
    : "千葉大学体育会漕艇部（ボート部）公式ホームページ";

  const getShareUrl = () => {
    if (typeof window !== "undefined") {
      if (!url) return window.location.href;
      return url.startsWith("http") ? url : `${window.location.origin}${url}`;
    }
    return url ?? "";
  };

  const getShareTitle = () => {
    if (title) return `${title} | ${siteLabel}`;
    if (typeof document !== "undefined" && document.title) return document.title;
    return defaultTitle;
  };

  const copyUrl = async () => {
    const fullUrl = getShareUrl();
    try {
      await navigator.clipboard.writeText(fullUrl);
    } catch {
      const el = document.createElement("textarea");
      el.value = fullUrl;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  /** スマホではOS標準の共有シートを1タップで起動、非対応環境ではURLをコピー */
  const handleNativeShare = async () => {
    const fullUrl = getShareUrl();
    const shareTitle = getShareTitle();
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareTitle,
          url: fullUrl,
        });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
      }
    }
    await copyUrl();
  };

  const shareBaseUrl = url ?? "https://chibaunivcrew.vercel.app/";
  const encodedUrl = encodeURIComponent(shareBaseUrl);
  const encodedText = encodeURIComponent(title ? `${title} | ${siteLabel}` : defaultTitle);
  const lineHref = `https://social-plugins.line.me/lineit/share?url=${encodedUrl}`;
  const xHref = `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`;

  if (variant === "footer") {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        <button
          type="button"
          onClick={() => void handleNativeShare()}
          className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/8 px-3.5 py-2.5 text-xs font-bold text-white transition hover:border-white/35 hover:bg-white/14"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-[#f2db9f]" aria-hidden />
              {isEn ? "URL Copied" : "URLをコピーしました"}
            </>
          ) : (
            <>
              <Share2 className="h-4 w-4" aria-hidden />
              {isEn ? "Share this page" : "このページを共有"}
            </>
          )}
        </button>
        <button
          type="button"
          onClick={() =>
            window.open(
              `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(getShareUrl())}`,
              "_blank",
              "noopener,noreferrer",
            )
          }
          aria-label={isEn ? "Share on LINE" : "LINEで送る"}
          title={isEn ? "Share on LINE" : "LINEで送る"}
          className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#06C755] px-3.5 text-xs font-bold text-white transition hover:brightness-95"
        >
          <LineIcon className="h-4 w-4" />
          LINE
        </button>
      </div>
    );
  }

  if (variant === "compact") {
    return (
      <button
        type="button"
        onClick={() => void handleNativeShare()}
        aria-label={isEn ? "Share this article" : "この記事を共有する"}
        className={cn(
          "inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/30 bg-white/12 px-3 py-1 text-xs font-bold text-white backdrop-blur-xs transition hover:bg-white/22",
          className,
        )}
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-[#f2db9f]" aria-hidden />
            {isEn ? "Copied" : "URLコピー済み"}
          </>
        ) : (
          <>
            <Share2 className="h-3.5 w-3.5" aria-hidden />
            {isEn ? "Share" : "共有"}
          </>
        )}
      </button>
    );
  }

  return (
    <div
      className={cn(
        "rounded-3xl border border-black/8 bg-white p-6 shadow-xs sm:p-7",
        className,
      )}
    >
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.22em] text-enji">
          <Share2 className="h-4 w-4" aria-hidden />
          SHARE THIS ARTICLE
        </div>
        <p className="text-xs text-nezumi-dark sm:text-sm">
          {isEn
            ? "Share this article with teammates, alumni, family, and friends in one tap."
            : "この記事を部員・OB/OG・保護者の方やご友人へワンタップで共有できます。"}
        </p>

        <div className="mt-1 flex flex-wrap items-center justify-center gap-2.5">
          {/* メイン：共有マーク（スマホはOS共有シート、PCはワンタップコピー） */}
          <button
            type="button"
            onClick={() => void handleNativeShare()}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-enji px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-enji/20 transition hover:bg-enji-dark sm:text-sm"
          >
            <Share2 className="h-4 w-4" aria-hidden />
            {isEn ? "Share" : "共有する"}
          </button>

          {/* LINEで送る */}
          <a
            href={lineHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#06C755] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:brightness-95 sm:text-sm"
          >
            <LineIcon className="h-4 w-4" />
            {isEn ? "Share on LINE" : "LINEで送る"}
          </a>

          {/* Xでシェア */}
          <a
            href={xHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#111827] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-black sm:text-sm"
          >
            <XIcon className="h-3.5 w-3.5" />
            {isEn ? "Share on X" : "Xでシェア"}
          </a>

          {/* URLコピー */}
          <button
            type="button"
            onClick={() => void copyUrl()}
            className={cn(
              "inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-bold transition sm:text-sm",
              copied
                ? "border-emerald-600/40 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200"
                : "border-black/15 bg-paper text-ink hover:border-enji hover:text-enji",
            )}
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" aria-hidden />
                {isEn ? "URL Copied" : "URLをコピーしました"}
              </>
            ) : (
              <>
                <Link2 className="h-4 w-4" aria-hidden />
                {isEn ? "Copy URL" : "URLをコピー"}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
