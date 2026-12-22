"use client";

import { useEffect, useRef, useState } from "react";
import { Heart } from "lucide-react";
import {
  LIKES_SYNC_EVENT,
  type LikeSyncDetail,
  broadcastLikeSync,
  fetchAllLikeCounts,
  fetchSingleLikeCount,
  getLikedSet,
  sendLikeAction,
  setArticleLikedLocally,
} from "@/lib/likes-client";
import { cn } from "@/lib/utils";
import { useLang } from "./LanguageProvider";

/**
 * お知らせ記事の「いいね」ボタン（記事詳細のヒーロー上部・記事末尾）
 * 全訪問者で共有される合計いいね数を表示し、同一ページ内の複数ボタンも即座に同期します。
 */
export default function NewsLikeButton({
  articleId,
  variant = "card",
  className,
}: {
  articleId: string;
  variant?: "hero" | "card";
  className?: string;
}) {
  const { isEn } = useLang();
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  const [popping, setPopping] = useState(false);
  const pendingRef = useRef(false);

  useEffect(() => {
    let active = true;
    setLiked(getLikedSet().has(articleId));

    void fetchSingleLikeCount(articleId).then((serverCount) => {
      if (active) setCount(serverCount);
    });

    const onSync = (event: Event) => {
      const detail = (event as CustomEvent<LikeSyncDetail>).detail;
      if (!detail || detail.id !== articleId) return;
      setLiked(detail.liked);
      setCount(detail.count);
    };

    window.addEventListener(LIKES_SYNC_EVENT, onSync);
    return () => {
      active = false;
      window.removeEventListener(LIKES_SYNC_EVENT, onSync);
    };
  }, [articleId]);

  const handleToggle = async () => {
    if (pendingRef.current) return;
    pendingRef.current = true;

    const prevLiked = liked;
    const prevCount = count ?? 0;
    const nextLiked = !prevLiked;
    const optimisticCount = Math.max(0, prevCount + (nextLiked ? 1 : -1));

    setLiked(nextLiked);
    setCount(optimisticCount);
    setArticleLikedLocally(articleId, nextLiked);
    broadcastLikeSync({ id: articleId, count: optimisticCount, liked: nextLiked });

    if (nextLiked) {
      setPopping(true);
      window.setTimeout(() => setPopping(false), 420);
    }

    try {
      const serverCount = await sendLikeAction(articleId, nextLiked ? "like" : "unlike");
      setCount(serverCount);
      broadcastLikeSync({ id: articleId, count: serverCount, liked: nextLiked });
    } catch {
      // 失敗時はロールバック
      setLiked(prevLiked);
      setCount(prevCount);
      setArticleLikedLocally(articleId, prevLiked);
      broadcastLikeSync({ id: articleId, count: prevCount, liked: prevLiked });
    } finally {
      pendingRef.current = false;
    }
  };

  const displayCount = count === null ? "—" : count.toLocaleString(isEn ? "en-US" : "ja-JP");

  if (variant === "hero") {
    return (
      <button
        type="button"
        onClick={() => void handleToggle()}
        aria-pressed={liked}
        aria-label={
          isEn
            ? liked
              ? "Unlike this article"
              : "Like this article"
            : liked
              ? "この記事のいいねを取り消す"
              : "この記事にいいねする"
        }
        className={cn(
          "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold backdrop-blur-xs transition-all active:scale-95",
          liked
            ? "border-[#ff9bb0]/60 bg-[#d93855]/90 text-white shadow-sm shadow-black/20"
            : "border-white/30 bg-white/12 text-white hover:bg-white/22",
          className,
        )}
      >
        <Heart
          className={cn(
            "h-3.5 w-3.5 transition-transform",
            liked && "fill-current text-white",
            popping && "animate-[heartPop_0.4s_ease]",
          )}
          aria-hidden
        />
        <span>{isEn ? "Like" : "いいね"}</span>
        <span className="font-display text-xs tracking-wider tabular-nums opacity-95">{displayCount}</span>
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
      <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="text-center sm:text-left">
          <p className="font-display text-xs font-semibold tracking-[0.25em] text-enji">
            CHEER THIS ARTICLE
          </p>
          <p className="mt-1 text-sm font-bold text-ink sm:text-base">
            {isEn
              ? "Enjoyed this article? Tap Like to cheer us on!"
              : "この記事が良かったら「いいね」で応援！"}
          </p>
          <p className="mt-0.5 text-xs text-nezumi-dark">
            {isEn ? (
              <>
                <span className="font-display text-sm font-bold text-enji tabular-nums">{displayCount}</span>{" "}
                {count === 1 ? "like so far" : "total likes"}
              </>
            ) : (
              <>
                合計 <span className="font-display text-sm font-bold text-enji tabular-nums">{displayCount}</span> 件のいいねが届いています
              </>
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void handleToggle()}
          aria-pressed={liked}
          aria-label={
            isEn
              ? liked
                ? "Unlike this article"
                : "Like this article"
              : liked
                ? "この記事のいいねを取り消す"
                : "この記事にいいねする"
          }
          className={cn(
            "group inline-flex min-w-[168px] shrink-0 cursor-pointer items-center justify-center gap-2.5 rounded-full border px-6 py-3.5 text-sm font-bold transition-all active:scale-95",
            liked
              ? "border-enji bg-enji text-white shadow-lg shadow-enji/25 hover:bg-enji-dark"
              : "border-enji/30 bg-enji-light text-enji hover:border-enji hover:bg-enji hover:text-white dark:border-[#e67e90]/40",
          )}
        >
          <Heart
            className={cn(
              "h-5 w-5 transition-transform group-hover:scale-110",
              liked && "fill-current",
              popping && "animate-[heartPop_0.4s_ease]",
            )}
            aria-hidden
          />
          <span>{isEn ? (liked ? "Liked" : "Like") : liked ? "いいね済み" : "いいね！"}</span>
          <span
            className={cn(
              "ml-0.5 rounded-full px-2.5 py-0.5 font-display text-sm leading-none tracking-wider tabular-nums",
              liked
                ? "bg-white/20 text-white"
                : "bg-white/85 text-enji group-hover:bg-white/20 group-hover:text-white dark:bg-black/25",
            )}
          >
            {displayCount}
          </span>
        </button>
      </div>
    </div>
  );
}

/**
 * 記事一覧カード（NewsCard）用の軽量いいね数表示バッジ。
 * 同一ページ上の複数カードでも API リクエストは 1 回に自動集約されます。
 */
export function NewsCardLikeBadge({ articleId }: { articleId: string }) {
  const { isEn } = useLang();
  const [count, setCount] = useState<number | null>(null);
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    let active = true;
    setLiked(getLikedSet().has(articleId));

    void fetchAllLikeCounts().then((map) => {
      if (active) setCount(map[articleId] ?? 0);
    });

    const onSync = (event: Event) => {
      const detail = (event as CustomEvent<LikeSyncDetail>).detail;
      if (!detail || detail.id !== articleId) return;
      setCount(detail.count);
      setLiked(detail.liked);
    };

    window.addEventListener(LIKES_SYNC_EVENT, onSync);
    return () => {
      active = false;
      window.removeEventListener(LIKES_SYNC_EVENT, onSync);
    };
  }, [articleId]);

  if (count === null) {
    return <span className="h-4 w-8" aria-hidden />;
  }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-xs font-medium tabular-nums transition-colors",
        liked || count > 0 ? "text-enji" : "text-nezumi",
      )}
      aria-label={isEn ? `${count} likes` : `いいね ${count}件`}
    >
      <Heart className={cn("h-3.5 w-3.5", (liked || count > 0) && "fill-current")} aria-hidden />
      <span className="font-display tracking-wider">{count.toLocaleString(isEn ? "en-US" : "ja-JP")}</span>
    </span>
  );
}
