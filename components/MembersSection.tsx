"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  GraduationCap,
  Heart,
  School,
  Star,
  Trophy,
  UserRound,
  Users,
  X,
} from "lucide-react";
import type { Member } from "@/lib/data";
import type { MemberRaceRecord } from "@/lib/member-results";
import { cn } from "@/lib/utils";
import { useLang } from "./LanguageProvider";

type FilterKey = "all" | "officer" | "rower" | "manager" | "4" | "3" | "2" | "1";

const INITIAL_VISIBLE_RESULTS = 4;

function matchesGrade(grade: string, yearDigit: "4" | "3" | "2" | "1"): boolean {
  return grade.trim().startsWith(yearDigit);
}

function gradeRank(grade: string): number {
  const g = grade.trim();
  if (/院2|M2|Master'?s?\s*2/i.test(g)) return 6;
  if (/院1|M1|Master'?s?\s*1/i.test(g)) return 5;
  const m = g.match(/(\d)/);
  return m ? Number(m[1]) : 0;
}

function isManagerRole(role: string): boolean {
  return role.includes("マネージャー") || /^manager$/i.test(role.trim());
}

function roleBadgeClass(member: Member, backdrop = false): string {
  if (member.officer) return "bg-enji text-white";
  if (isManagerRole(member.role)) return "bg-[#8c6b28] text-white";
  return backdrop ? "bg-ink/75 text-white backdrop-blur-xs" : "bg-ink/80 text-white";
}

function roleLabelTextClass(member: Member): string {
  if (member.officer) return "text-enji";
  if (isManagerRole(member.role)) return "text-[#8c6b28] dark:text-[#e6c478]";
  return "text-nezumi-dark";
}

export default function MembersSection({
  members,
  memberRaceResults = [],
  columns = 4,
}: {
  members: Member[];
  memberRaceResults?: MemberRaceRecord[][];
  columns?: 3 | 4;
}) {
  const { isEn } = useLang();
  const [filter, setFilter] = useState<FilterKey>("all");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [showAllResults, setShowAllResults] = useState(false);

  const indexedMembers = useMemo(
    () => members.map((member, originalIndex) => ({ member, originalIndex })),
    [members],
  );

  /** 幹部は登録順のまま、漕手・マネージャーはそれぞれ学年順（上級生→下級生）に自動整列 */
  const grouped = useMemo(() => {
    const officers = indexedMembers.filter(({ member }) => member.officer);
    const rowers = indexedMembers
      .filter(({ member }) => !member.officer && !isManagerRole(member.role))
      .sort(
        (a, b) =>
          gradeRank(b.member.grade) - gradeRank(a.member.grade) ||
          a.originalIndex - b.originalIndex,
      );
    const managers = indexedMembers
      .filter(({ member }) => !member.officer && isManagerRole(member.role))
      .sort(
        (a, b) =>
          gradeRank(b.member.grade) - gradeRank(a.member.grade) ||
          a.originalIndex - b.originalIndex,
      );
    return { officers, rowers, managers };
  }, [indexedMembers]);

  const orderedAll = useMemo(
    () => [...grouped.officers, ...grouped.rowers, ...grouped.managers],
    [grouped],
  );

  const filtered = useMemo(() => {
    if (filter === "all") return orderedAll;
    if (filter === "officer") return grouped.officers;
    if (filter === "rower") return grouped.rowers;
    if (filter === "manager") return grouped.managers;
    return orderedAll.filter(({ member }) => matchesGrade(member.grade, filter));
  }, [filter, grouped, orderedAll]);

  const activeEntry = activeIndex !== null ? filtered[activeIndex] ?? null : null;
  const activeMember = activeEntry?.member ?? null;
  const activeResults = activeEntry ? memberRaceResults[activeEntry.originalIndex] ?? [] : [];

  /* 表示中の部員が切り替わったら実績一覧の開閉をリセット */
  useEffect(() => {
    setShowAllResults(false);
  }, [activeEntry?.originalIndex]);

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

  const hasGrade4 = members.some((m) => matchesGrade(m.grade, "4"));

  const tabs: { key: FilterKey; label: string; count: number }[] = [
    { key: "all", label: isEn ? "All" : "全員", count: members.length },
    { key: "officer", label: isEn ? "Officers" : "幹部", count: grouped.officers.length },
    { key: "rower", label: isEn ? "Rowers" : "漕手", count: grouped.rowers.length },
    { key: "manager", label: isEn ? "Managers" : "マネージャー", count: grouped.managers.length },
    ...(hasGrade4
      ? [
          {
            key: "4" as const,
            label: isEn ? "4th Year" : "4年",
            count: members.filter((m) => matchesGrade(m.grade, "4")).length,
          },
        ]
      : []),
    { key: "3", label: isEn ? "3rd Year" : "3年", count: members.filter((m) => matchesGrade(m.grade, "3")).length },
    { key: "2", label: isEn ? "2nd Year" : "2年", count: members.filter((m) => matchesGrade(m.grade, "2")).length },
    { key: "1", label: isEn ? "1st Year" : "1年", count: members.filter((m) => matchesGrade(m.grade, "1")).length },
  ];

  const gridClass = cn(
    "grid grid-cols-2 gap-4 md:gap-6",
    columns === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4",
  );

  const renderMemberCard = (
    { member: m, originalIndex }: { member: Member; originalIndex: number },
    flatIndex: number,
  ) => (
    <button
      key={`${m.name}-${originalIndex}`}
      type="button"
      onClick={() => setActiveIndex(flatIndex)}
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
            "absolute left-3 top-3 rounded-full px-3 py-0.5 text-[11px] font-bold shadow",
            roleBadgeClass(m, true),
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
        <p className={cn("text-[11px] font-bold tracking-wider", roleLabelTextClass(m))}>
          {m.role}
        </p>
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
  );

  const sectionGroups: {
    key: string;
    en: string;
    ja: string;
    accent: string;
    items: { member: Member; originalIndex: number }[];
    offset: number;
  }[] = [
    {
      key: "officers",
      en: "OFFICERS",
      ja: isEn ? "Officers" : "幹部",
      accent: "bg-enji",
      items: grouped.officers,
      offset: 0,
    },
    {
      key: "rowers",
      en: "ROWERS",
      ja: isEn ? "Rowers" : "漕手",
      accent: "bg-ink dark:bg-white/60",
      items: grouped.rowers,
      offset: grouped.officers.length,
    },
    {
      key: "managers",
      en: "MANAGERS",
      ja: isEn ? "Managers" : "マネージャー",
      accent: "bg-[#8c6b28]",
      items: grouped.managers,
      offset: grouped.officers.length + grouped.rowers.length,
    },
  ].filter((g) => g.items.length > 0);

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
        <span className="ml-auto hidden text-xs text-nezumi xl:inline">
          {isEn
            ? "Click any member to view their profile & race results"
            : "各部員をクリックするとプロフィール・大会実績を表示します"}
        </span>
      </div>

      {/* 部員カード一覧（「全員」表示時は 幹部 → 漕手(学年順) → マネージャー(学年順) の3グループ表示） */}
      {filter === "all" ? (
        <div className="mt-10 space-y-12">
          {sectionGroups.map((group) => (
            <div key={group.key}>
              <div className="mb-5 flex items-center gap-3">
                <span className={cn("h-5 w-1 shrink-0 rounded-full", group.accent)} aria-hidden />
                <h3 className="font-serif text-lg font-bold text-ink md:text-xl">{group.ja}</h3>
                <span className="font-display text-[11px] tracking-[0.24em] text-nezumi">
                  {group.en}
                </span>
                <span className="rounded-full bg-paper px-2.5 py-0.5 font-display text-[11px] font-semibold text-nezumi-dark ring-1 ring-black/5">
                  {group.items.length}
                </span>
                <span className="h-px flex-1 bg-black/8 dark:bg-white/10" aria-hidden />
              </div>
              <div className={gridClass}>
                {group.items.map((entry, localIdx) =>
                  renderMemberCard(entry, group.offset + localIdx),
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className={cn("mt-8", gridClass)}>
          {filtered.map((entry, idx) => renderMemberCard(entry, idx))}
        </div>
      )}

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
            <div className="relative flex min-h-[220px] max-h-[38vh] shrink-0 items-center justify-center overflow-hidden bg-[#14171d] md:col-span-6 md:max-h-none md:min-h-[460px]">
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
                    className="relative z-10 max-h-[38vh] w-auto max-w-full object-contain p-2 md:max-h-[82vh] md:p-4"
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
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-6 md:col-span-6 md:max-h-[92vh] md:p-8">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      "rounded-full px-3 py-0.5 text-xs font-bold",
                      roleBadgeClass(activeMember),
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

              {/* 大会実績（戦績データから自動で紐付け） */}
              {activeResults.length > 0 && (
                <div className="mt-5 border-t border-black/8 pt-5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="inline-flex items-center gap-1.5 font-display text-[11px] font-semibold tracking-[0.22em] text-enji">
                        <Trophy className="h-3.5 w-3.5" aria-hidden />
                        RACE RESULTS
                      </p>
                      <h4 className="mt-0.5 font-serif text-base font-bold text-ink">
                        {isEn ? "Competition Results" : "大会実績"}
                      </h4>
                    </div>
                    <span className="rounded-full bg-paper px-2.5 py-0.5 font-display text-[11px] font-semibold tracking-wider text-nezumi-dark ring-1 ring-black/5">
                      {isEn
                        ? `${activeResults.length} ${activeResults.length === 1 ? "Race" : "Races"}`
                        : `全${activeResults.length}レース`}
                    </span>
                  </div>

                  <ul className="mt-3 space-y-2">
                    {(showAllResults
                      ? activeResults
                      : activeResults.slice(0, INITIAL_VISIBLE_RESULTS)
                    ).map((rec, rIdx) => (
                      <li
                        key={`${rec.year}-${rec.competition}-${rec.event}-${rIdx}`}
                        className={cn(
                          "rounded-xl border px-3.5 py-2.5 transition-colors",
                          rec.highlight
                            ? "border-enji/25 bg-enji-light/55 dark:border-enji/45 dark:bg-enji/15"
                            : "border-black/8 bg-paper/65",
                        )}
                      >
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-nezumi-dark">
                          <span className="rounded bg-ink px-1.5 py-0.5 font-display text-[10px] font-semibold leading-none tracking-wider text-white dark:bg-white/15">
                            {rec.year}
                          </span>
                          <span className="font-bold text-ink/90">{rec.competition}</span>
                          {rec.date && <span className="text-nezumi">({rec.date})</span>}
                        </div>

                        <div className="mt-1.5 flex items-baseline justify-between gap-3">
                          <p className="text-xs font-medium text-ink/85">{rec.event}</p>
                          <div className="shrink-0 text-right">
                            <span
                              className={cn(
                                "inline-flex items-center gap-1 text-xs font-bold",
                                rec.highlight ? "text-enji" : "text-ink",
                              )}
                            >
                              {rec.highlight && (
                                <Star className="h-3 w-3 shrink-0 fill-current" aria-hidden />
                              )}
                              <span>{rec.result}</span>
                            </span>
                            {rec.time && (
                              <span className="ml-1.5 font-display text-[11px] text-nezumi">
                                {rec.time}
                              </span>
                            )}
                          </div>
                        </div>

                        {rec.isMultiCrew && rec.crew && (
                          <p className="mt-1 flex items-center gap-1 text-[11px] leading-snug text-nezumi">
                            <Users className="h-3 w-3 shrink-0 opacity-70" aria-hidden />
                            <span className="truncate">{rec.crew}</span>
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>

                  {activeResults.length > INITIAL_VISIBLE_RESULTS && (
                    <button
                      type="button"
                      onClick={() => setShowAllResults((v) => !v)}
                      className="mt-2.5 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-black/10 bg-paper/70 px-3 py-2 text-xs font-bold text-ink transition hover:border-enji hover:text-enji"
                    >
                      <span>
                        {showAllResults
                          ? isEn
                            ? "Show Fewer"
                            : "一部のみ表示に戻す"
                          : isEn
                            ? `Show All ${activeResults.length} Results`
                            : `すべての大会実績を見る（全${activeResults.length}件）`}
                      </span>
                      <ChevronDown
                        className={cn(
                          "h-3.5 w-3.5 transition-transform duration-200",
                          showAllResults && "rotate-180",
                        )}
                        aria-hidden
                      />
                    </button>
                  )}

                  <div className="mt-2.5 text-right">
                    <Link
                      href="/results"
                      onClick={() => setActiveIndex(null)}
                      className="group inline-flex items-center gap-1 text-[11px] font-bold text-enji hover:underline underline-offset-4"
                    >
                      {isEn ? "View All Club Results" : "部の全戦績ページを見る"}
                      <ArrowRight
                        className="h-3 w-3 transition-transform group-hover:translate-x-0.5"
                        aria-hidden
                      />
                    </Link>
                  </div>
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
                    {filtered[(activeIndex - 1 + filtered.length) % filtered.length].member.name}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((i) => (i === null ? 0 : (i + 1) % filtered.length))
                    }
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-black/10 px-3.5 py-1.5 transition hover:border-enji hover:text-enji"
                  >
                    {filtered[(activeIndex + 1) % filtered.length].member.name}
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
