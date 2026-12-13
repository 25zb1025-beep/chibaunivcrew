"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  GraduationCap,
  Heart,
  School,
  UserRound,
  X,
} from "lucide-react";
import type { Member } from "@/lib/data";
import { cn } from "@/lib/utils";
import { useLang } from "./LanguageProvider";

type FilterKey = "all" | "officer" | "3" | "2" | "1";

function matchesGrade(grade: string, yearDigit: "3" | "2" | "1"): boolean {
  return grade.trim().startsWith(yearDigit);
}

export default function MembersSection({ members }: { members: Member[] }) {
  const { isEn } = useLang();
  const [filter, setFilter] = useState<FilterKey>("all");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const filtered = useMemo(() => {
    if (filter === "all") return members;
    if (filter === "officer") return members.filter((m) => m.officer);
    return members.filter((m) => matchesGrade(m.grade, filter));
  }, [filter, members]);

  const activeMember = activeIndex !== null ? filtered[activeIndex] ?? null : null;

  /* キーボード操作（Esc / 左右矢印）＆背面スクロールロック */
  useEffect(() => {
    if (activeIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight")
        setActiveIndex((i) => (i === null ? null : (i + 1) % filtered.length));
      if (e.key === "ArrowLeft")
        setActiveIndex((i) => (i === null ? null : (i - 1 + filtered.length) % filtered.length));
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [activeIndex, filtered.length]);

  const tabs: { key: FilterKey; label: string; count: number }[] = [
    { key: "all", label: isEn ? "All" : "全員", count: members.length },
    { key: "officer", label: isEn ? "Officers" : "幹部", count: members.filter((m) => m.officer).length },
    { key: "3", label: isEn ? "3rd Year" : "3年", count: members.filter((m) => matchesGrade(m.grade, "3")).length },
    { key: "2", label: isEn ? "2nd Year" : "2年", count: members.filter((m) => matchesGrade(m.grade, "2")).length },
    { key: "1", label: isEn ? "1st Year" : "1年", count: members.filter((m) => matchesGrade(m.grade, "1")).length },
  ];

  return (
    <>
      {/* フィルタタブ */}
      <div className="mt-8 flex flex-wrap items-center gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => {
              setFilter(tab.key);
              setActiveIndex(null);
            }}
            className={cn(
              "cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold transition",
              filter === tab.key
                ? "bg-enji text-white shadow-sm shadow-enji/25"
                : "border border-black/10 bg-white text-nezumi-dark hover:border-enji/40 hover:text-enji",
            )}
          >
            {tab.label}
            <span className="ml-1 font-display opacity-75">({tab.count})</span>
          </button>
        ))}
        <span className="ml-auto hidden text-xs text-nezumi sm:inline">
          {isEn ? "Click any member to view their full profile" : "各部員をクリックすると詳細プロフィールを表示します"}
        </span>
      </div>

      {/* 部員カードグリッド */}
      <div className="mt-8 grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
        {filtered.map((m, idx) => (
          <button
            key={m.name}
            type="button"
            onClick={() => setActiveIndex(idx)}
            className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl bg-white text-left shadow-[0_2px_16px_rgba(31,41,55,0.06)] ring-1 ring-black/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:ring-enji/30 focus-visible:outline-2 focus-visible:outline-enji"
          >
            {/* 1:1 写真枠（各写真に合わせて顔が見えやすい object-position を設定） */}
            <div className="relative aspect-square w-full overflow-hidden bg-paper">
              {m.image.src ? (
                <div className="relative h-full w-full transition-transform duration-700 ease-out group-hover:scale-105">
                  <div
                    className="relative h-full w-full"
                    style={
                      m.image.cardScale
                        ? {
                            transform: `scale(${m.image.cardScale})`,
                            transformOrigin: m.image.position ?? "50% 50%",
                          }
                        : undefined
                    }
                  >
                    <Image
                      src={m.image.src}
                      alt={m.image.alt}
                      fill
                      sizes="(min-width: 1024px) 25vw, 50vw"
                      className="object-cover"
                      style={{ objectPosition: m.image.position ?? "50% 35%" }}
                    />
                  </div>
                </div>
              ) : (
                <div className="flex h-full w-full items-center justify-center text-nezumi">
                  <UserRound className="h-10 w-10" aria-hidden />
                </div>
              )}

              {/* 役職バッジ */}
              <span
                className={cn(
                  "absolute left-3 top-3 rounded-full px-3 py-0.5 text-[11px] font-bold text-white shadow",
                  m.officer ? "bg-enji" : "bg-ink/75 backdrop-blur-xs",
                )}
              >
                {m.role}
              </span>

              {/* ホバー時の「詳細を見る」ピル */}
              <span className="pointer-events-none absolute bottom-2.5 right-2.5 rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-bold text-white opacity-0 backdrop-blur-xs transition-opacity duration-300 group-hover:opacity-100">
                {isEn ? "View Profile →" : "詳しく見る →"}
              </span>
            </div>

            {/* 情報欄（役職・名前・学年・所属学部） */}
            <div className="flex flex-1 flex-col p-4 md:p-5">
              <p className="text-[11px] font-bold tracking-wider text-enji">{m.role}</p>
              <p className="mt-0.5 font-serif text-base font-bold text-ink transition-colors group-hover:text-enji md:text-lg">
                {m.name}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-nezumi-dark">
                <span className="rounded-md bg-paper px-2 py-0.5 font-bold text-ink/80 ring-1 ring-black/5">
                  {m.grade}
                </span>
                <span>{m.faculty}</span>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* ===== 部員詳細モーダル ===== */}
      {activeMember && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isEn ? `${activeMember.name} profile` : `${activeMember.name}の詳細プロフィール`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6"
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-white/15 md:grid md:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 閉じるボタン */}
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label={isEn ? "Close" : "閉じる"}
              className="absolute right-3.5 top-3.5 z-20 grid h-9 w-9 cursor-pointer place-items-center rounded-full bg-black/55 text-white backdrop-blur-xs transition hover:bg-enji md:bg-paper md:text-ink md:hover:bg-enji md:hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            {/* 左側：見やすいフル写真表示エリア（切れずに全体が見える） */}
            <div className="relative flex min-h-[260px] max-h-[44vh] items-center justify-center overflow-hidden bg-[#14171d] md:col-span-6 md:max-h-none md:min-h-[460px]">
              {activeMember.image.src && (
                <>
                  {/* ぼかし背景で余白も自然になじませる */}
                  <img
                    src={activeMember.image.src}
                    alt=""
                    aria-hidden
                    className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-2xl"
                  />
                  <img
                    src={activeMember.image.src}
                    alt={activeMember.image.alt}
                    className="relative z-10 max-h-[44vh] w-auto max-w-full object-contain p-2 md:max-h-[82vh] md:p-4"
                  />
                </>
              )}

              {/* モーダル内 前/次ボタン */}
              {filtered.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((i) =>
                        i === null ? 0 : (i - 1 + filtered.length) % filtered.length,
                      )
                    }
                    aria-label={isEn ? "Previous member" : "前の部員を見る"}
                    className="absolute left-3 top-1/2 z-20 grid h-10 w-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-black/55 text-white ring-1 ring-white/20 backdrop-blur-xs transition hover:bg-enji"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((i) => (i === null ? 0 : (i + 1) % filtered.length))
                    }
                    aria-label={isEn ? "Next member" : "次の部員を見る"}
                    className="absolute right-3 top-1/2 z-20 grid h-10 w-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-black/55 text-white ring-1 ring-white/20 backdrop-blur-xs transition hover:bg-enji"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}

              <span className="absolute bottom-3 left-3 z-20 rounded-full bg-black/60 px-3 py-1 font-display text-[11px] tracking-widest text-white backdrop-blur-xs">
                {String(activeIndex + 1).padStart(2, "0")} / {String(filtered.length).padStart(2, "0")}
              </span>
            </div>

            {/* 右側：詳細プロフィール */}
            <div className="flex flex-col overflow-y-auto p-6 md:col-span-6 md:p-8">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      "rounded-full px-3 py-0.5 text-xs font-bold text-white",
                      activeMember.officer ? "bg-enji" : "bg-ink/80",
                    )}
                  >
                    {activeMember.role}
                  </span>
                  <span className="rounded-full bg-paper px-3 py-0.5 text-xs font-bold text-ink/80 ring-1 ring-black/5">
                    {activeMember.grade}
                  </span>
                </div>

                <h3 className="mt-3 font-serif text-2xl font-bold text-ink md:text-3xl">
                  {activeMember.name}
                </h3>
                {activeMember.kana && (
                  <p className="mt-0.5 text-xs tracking-wider text-nezumi">
                    {activeMember.kana}
                  </p>
                )}
              </div>

              {/* 属性リスト */}
              <dl className="mt-5 space-y-3 border-y border-black/8 py-5 text-sm">
                <div className="flex items-start gap-3">
                  <dt className="flex w-28 shrink-0 items-center gap-1.5 text-xs font-bold text-nezumi-dark">
                    <GraduationCap className="h-4 w-4 text-enji" aria-hidden />
                    {isEn ? "Department" : "所属"}
                  </dt>
                  <dd className="flex-1 font-medium text-ink">
                    {activeMember.department ?? activeMember.faculty}
                  </dd>
                </div>

                {activeMember.highSchool && (
                  <div className="flex items-start gap-3">
                    <dt className="flex w-28 shrink-0 items-center gap-1.5 text-xs font-bold text-nezumi-dark">
                      <School className="h-4 w-4 text-enji" aria-hidden />
                      {isEn ? "High School" : "出身高校"}
                    </dt>
                    <dd className="flex-1 font-medium text-ink">{activeMember.highSchool}</dd>
                  </div>
                )}

                {activeMember.sportsHistory && (
                  <div className="flex items-start gap-3">
                    <dt className="flex w-28 shrink-0 items-center gap-1.5 text-xs font-bold text-nezumi-dark">
                      <Dumbbell className="h-4 w-4 text-enji" aria-hidden />
                      {isEn ? "Past Sports" : "出身部活"}
                    </dt>
                    <dd className="flex-1 font-medium text-ink">{activeMember.sportsHistory}</dd>
                  </div>
                )}

                {activeMember.hobbies && (
                  <div className="flex items-start gap-3">
                    <dt className="flex w-28 shrink-0 items-center gap-1.5 text-xs font-bold text-nezumi-dark">
                      <Heart className="h-4 w-4 text-enji" aria-hidden />
                      {isEn ? "Hobbies" : "趣味・好物"}
                    </dt>
                    <dd className="flex-1 font-medium text-ink">{activeMember.hobbies}</dd>
                  </div>
                )}
              </dl>

              {/* 紹介コメント */}
              {activeMember.bio && (
                <div className="mt-5 rounded-2xl bg-paper p-4 ring-1 ring-black/5">
                  <p className="font-display text-[11px] font-semibold tracking-[0.22em] text-enji">
                    PROFILE &amp; MESSAGE
                  </p>
                  <p className="mt-2 whitespace-pre-line text-sm leading-loose text-ink/90">{activeMember.bio}</p>
                </div>
              )}

              {/* フッター切替リンク */}
              {filtered.length > 1 && (
                <div className="mt-auto flex items-center justify-between gap-2 pt-6 text-xs font-bold text-nezumi-dark">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((i) =>
                        i === null ? 0 : (i - 1 + filtered.length) % filtered.length,
                      )
                    }
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-black/10 px-3.5 py-1.5 transition hover:border-enji hover:text-enji"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden />
                    {filtered[(activeIndex - 1 + filtered.length) % filtered.length].name}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((i) => (i === null ? 0 : (i + 1) % filtered.length))
                    }
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-black/10 px-3.5 py-1.5 transition hover:border-enji hover:text-enji"
                  >
                    {filtered[(activeIndex + 1) % filtered.length].name}
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
