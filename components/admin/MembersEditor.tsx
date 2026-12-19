"use client";

import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Dumbbell,
  GraduationCap,
  Heart,
  Plus,
  School,
  Star,
  Trash2,
  Trophy,
  Users,
} from "lucide-react";
import type { Member, SeasonResults } from "@/lib/data";
import { getMemberRaceResults } from "@/lib/member-results";
import { cn } from "@/lib/utils";
import { AdminPreviewPanel, PreviewPin } from "./AdminPreviewKit";
import { Field, PhotoUploader, SelectInput, TextArea, TextInput } from "./AdminPrimitives";
import { resolvePreviewSrc, type StagedUpload } from "./imageUpload";

const FACULTIES = [
  "工学部",
  "園芸学部",
  "国際教養学部",
  "法政経学部",
  "理学部",
  "教育学部",
  "文学部",
  "医学部",
  "薬学部",
  "看護学部",
  "情報・データサイエンス学部",
];

const GRADES = ["1年", "2年", "3年", "4年", "院1年", "院2年"];

const ROLE_PRESETS: { label: string; officer: boolean }[] = [
  { label: "漕手", officer: false },
  { label: "マネージャー", officer: false },
  { label: "主将", officer: true },
  { label: "副将", officer: true },
  { label: "副代表", officer: true },
  { label: "主務", officer: true },
  { label: "会計", officer: true },
];

function isManagerRole(role: string): boolean {
  return role.includes("マネージャー") || /^manager$/i.test(role.trim());
}

function memberBadgeClass(member: Member): string {
  if (member.officer) return "bg-enji";
  if (isManagerRole(member.role)) return "bg-[#8c6b28]";
  return "bg-ink/75";
}

function parsePosition(pos?: string): [number, number] {
  if (!pos) return [50, 35];
  const m = pos.match(/(\d+(?:\.\d+)?)%\s+(\d+(?:\.\d+)?)%/);
  if (!m) return [50, 35];
  return [Number(m[1]), Number(m[2])];
}

export default function MembersEditor({
  members,
  seasonResults = [],
  profileMemberCount,
  onChange,
  onSyncMemberCount,
  stagedPreviews,
  onStageImage,
}: {
  members: Member[];
  seasonResults?: SeasonResults[];
  profileMemberCount: number;
  onChange: (next: Member[]) => void;
  onSyncMemberCount: (count: number) => void;
  stagedPreviews: Record<string, string>;
  onStageImage: (upload: StagedUpload) => void;
}) {
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [previewMode, setPreviewMode] = useState<string>("modal");
  const current = members[selectedIdx] ?? null;

  const currentRaces = useMemo(() => {
    if (!current) return [];
    return getMemberRaceResults(selectedIdx, current, members, seasonResults, seasonResults);
  }, [current, selectedIdx, members, seasonResults]);

  const updateCurrent = (patch: Partial<Member>) => {
    if (selectedIdx < 0 || selectedIdx >= members.length) return;
    onChange(members.map((m, i) => (i === selectedIdx ? { ...m, ...patch } : m)));
  };

  const addMember = () => {
    const fresh: Member = {
      name: "新入部員",
      kana: "",
      role: "漕手",
      officer: false,
      grade: "1年",
      faculty: "工学部",
      department: "工学部",
      highSchool: "",
      sportsHistory: "",
      hobbies: "",
      bio: "",
      image: { alt: "新入部員", position: "50% 35%" },
    };
    const next = [...members, fresh];
    onChange(next);
    setSelectedIdx(next.length - 1);
  };

  const deleteCurrent = () => {
    if (!current) return;
    if (!window.confirm(`${current.name} さんを部員一覧から削除してもよろしいですか？`)) return;
    const next = members.filter((_, i) => i !== selectedIdx);
    onChange(next);
    setSelectedIdx(Math.max(0, Math.min(selectedIdx, next.length - 1)));
  };

  const moveMember = (dir: -1 | 1) => {
    const target = selectedIdx + dir;
    if (target < 0 || target >= members.length) return;
    const copy = [...members];
    [copy[selectedIdx], copy[target]] = [copy[target], copy[selectedIdx]];
    onChange(copy);
    setSelectedIdx(target);
  };

  const promoteAllGrades = () => {
    if (
      !window.confirm(
        "全部員の学年を1つ繰り上げます（1年→2年、2年→3年、3年→4年）。\n卒業生はその後個別に削除してください。よろしいですか？",
      )
    ) {
      return;
    }
    const map: Record<string, string> = {
      "1年": "2年",
      "2年": "3年",
      "3年": "4年",
      "4年": "卒業",
      "院1年": "院2年",
    };
    onChange(members.map((m) => ({ ...m, grade: map[m.grade] ?? m.grade })));
  };

  const [posX, posY] = parsePosition(current?.image.position);
  const scale = current?.image.cardScale ?? 1;
  const officerCount = members.filter((m) => m.officer).length;
  const managerCount = members.filter((m) => !m.officer && isManagerRole(m.role)).length;
  const rowerCount = members.length - officerCount - managerCount;

  return (
    <div className="space-y-5">
      {/* 上部アクションバー ＋ 横スクロール部員セレクター */}
      <div className="space-y-4 rounded-3xl border border-black/8 bg-[#fdfbf7] p-4 shadow-[0_8px_24px_-18px_rgba(20,33,61,0.18)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={addMember}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-enji px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-enji-dark"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden />
              新入部員を追加
            </button>
            <button
              type="button"
              onClick={promoteAllGrades}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-black/12 bg-white px-3.5 py-2 text-xs font-bold text-ink transition hover:border-enji hover:text-enji"
            >
              <GraduationCap className="h-3.5 w-3.5 text-enji" aria-hidden />
              新年度：全員の学年を1つ上げる
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-[#efe8dc] px-3 py-1 text-[11px] text-nezumi-dark">
              登録 <strong className="text-ink">{members.length}名</strong>（幹部{officerCount} / 漕手
              {rowerCount} / マネ{managerCount}）
            </span>
            {members.length !== profileMemberCount && (
              <button
                type="button"
                onClick={() => onSyncMemberCount(members.length)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-enji-light px-3 py-1 text-[11px] font-bold text-enji transition hover:bg-enji hover:text-white"
              >
                <Users className="h-3.5 w-3.5" aria-hidden />
                基本情報の部員数も{members.length}名に揃える
              </button>
            )}
          </div>
        </div>

        {/* 横スクロール部員チップ一覧 */}
        <div className="space-y-1.5">
          <p className="text-[11px] text-nezumi">
            編集したい部員を選択してください（公開ページでは自動で「幹部 → 漕手（学年順）→ マネージャー（学年順）」に整理表示されます）
          </p>
          <div className="flex gap-2.5 overflow-x-auto pb-1.5 [scrollbar-width:thin]">
            {members.map((m, idx) => {
              const thumb = resolvePreviewSrc(m.image.src, stagedPreviews);
              const active = idx === selectedIdx;
              return (
                <button
                  key={`${m.name}-${idx}`}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={cn(
                    "flex w-[190px] shrink-0 cursor-pointer items-center gap-2.5 rounded-2xl border p-2 text-left transition",
                    active
                      ? "border-enji bg-enji-light/45 shadow-sm ring-2 ring-enji/20"
                      : "border-black/8 bg-white hover:border-enji/35",
                  )}
                >
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-paper">
                    {thumb && (
                      <img
                        src={thumb}
                        alt={m.name}
                        className="h-full w-full object-cover"
                        style={{
                          objectPosition: m.image.position ?? "50% 35%",
                          transform: m.image.cardScale ? `scale(${m.image.cardScale})` : undefined,
                          transformOrigin: m.image.position ?? "50% 35%",
                        }}
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <span
                      className={cn(
                        "inline-block rounded-full px-1.5 py-0.5 text-[9px] font-bold leading-none text-white",
                        memberBadgeClass(m),
                      )}
                    >
                      {m.role}
                    </span>
                    <p className="mt-0.5 truncate text-xs font-bold text-ink">{m.name}</p>
                    <p className="truncate text-[10px] text-nezumi">
                      {m.grade}・{m.faculty}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 下部：広々2ペイン（左7列フォーム ＋ 右5列ライブプレビュー） */}
      <div className="grid items-start gap-6 xl:grid-cols-12">
        {/* 左：選択中メンバーの編集フォーム */}
        <div className="xl:col-span-7">
          {current ? (
            <div className="space-y-5 rounded-3xl border border-black/8 bg-[#fdfbf7] p-5 shadow-[0_8px_28px_-18px_rgba(20,33,61,0.18)] sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/5 pb-4">
                <div>
                  <p className="text-xs font-bold text-enji">
                    部員プロフィール編集（{selectedIdx + 1} / {members.length}）
                  </p>
                  <p className="font-serif text-lg font-bold text-ink">{current.name}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => moveMember(-1)}
                    disabled={selectedIdx === 0}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-black/10 px-2.5 py-1.5 text-xs font-bold text-nezumi-dark hover:border-enji hover:text-enji disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                    前へ
                  </button>
                  <button
                    type="button"
                    onClick={() => moveMember(1)}
                    disabled={selectedIdx === members.length - 1}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-black/10 px-2.5 py-1.5 text-xs font-bold text-nezumi-dark hover:border-enji hover:text-enji disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                    後へ
                  </button>
                  <button
                    type="button"
                    onClick={deleteCurrent}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-red-200 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    削除
                  </button>
                </div>
              </div>

              {/* 写真アップロード＋リアルタイム顔位置スライダー */}
              <div className="grid gap-4 rounded-2xl bg-paper p-4 sm:grid-cols-2">
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-ink">
                    <span className="inline-grid h-5 min-w-5 place-items-center rounded-full bg-enji px-1 text-[10px] text-white">
                      ①
                    </span>
                    顔写真トリミング確認（1:1）
                  </p>
                  <div className="relative aspect-square w-full max-w-[220px] overflow-hidden rounded-2xl bg-white shadow ring-1 ring-black/10">
                    {resolvePreviewSrc(current.image.src, stagedPreviews) && (
                      <img
                        src={resolvePreviewSrc(current.image.src, stagedPreviews)}
                        alt={current.name}
                        className="h-full w-full object-cover"
                        style={{
                          objectPosition: `${posX}% ${posY}%`,
                          transform: scale > 1 ? `scale(${scale})` : undefined,
                          transformOrigin: `${posX}% ${posY}%`,
                        }}
                      />
                    )}
                    <span
                      className={cn(
                        "absolute left-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white",
                        memberBadgeClass(current),
                      )}
                    >
                      {current.role}
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <PhotoUploader
                    src={current.image.src}
                    stagedPreviews={stagedPreviews}
                    folder="members"
                    prefix={current.kana || "member"}
                    label="顔写真を変更・アップロード"
                    aspect="auto"
                    onUploaded={(upload) => {
                      onStageImage(upload);
                      updateCurrent({
                        image: {
                          ...current.image,
                          src: upload.publicPath,
                          alt: current.name,
                        },
                      });
                    }}
                  />

                  <div className="space-y-2 border-t border-black/8 pt-3">
                    <p className="text-[11px] font-bold text-ink">顔の見え方を微調整</p>
                    <label className="block text-[11px] text-nezumi-dark">
                      左右の位置：{posX}%
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={posX}
                        onChange={(e) =>
                          updateCurrent({
                            image: { ...current.image, position: `${e.target.value}% ${posY}%` },
                          })
                        }
                        className="mt-1 w-full accent-[#7A2332]"
                      />
                    </label>
                    <label className="block text-[11px] text-nezumi-dark">
                      上下の位置：{posY}%（小さくすると顔が下へ）
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={posY}
                        onChange={(e) =>
                          updateCurrent({
                            image: { ...current.image, position: `${posX}% ${e.target.value}%` },
                          })
                        }
                        className="mt-1 w-full accent-[#7A2332]"
                      />
                    </label>
                    <label className="block text-[11px] text-nezumi-dark">
                      ズーム：{scale.toFixed(2)}倍（引きの写真用）
                      <input
                        type="range"
                        min={1}
                        max={1.6}
                        step={0.05}
                        value={scale}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          updateCurrent({
                            image: { ...current.image, cardScale: v > 1 ? v : undefined },
                          });
                        }}
                        className="mt-1 w-full accent-[#7A2332]"
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field guide="③" label="氏名" hint="戦績タブのクルー名と自動照合されます" required>
                  <TextInput
                    value={current.name}
                    onChange={(name) =>
                      updateCurrent({ name, image: { ...current.image, alt: name } })
                    }
                  />
                </Field>
                <Field guide="③" label="ふりがな">
                  <TextInput
                    value={current.kana ?? ""}
                    onChange={(kana) => updateCurrent({ kana: kana || undefined })}
                    placeholder="例：ちば たろう"
                  />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <Field
                  guide="②"
                  label="役職"
                  hint="「主将」にすると基本情報の主将も自動更新"
                  required
                >
                  <TextInput
                    value={current.role}
                    onChange={(role) => updateCurrent({ role })}
                    placeholder="主将 / 副将 / 副代表 / 主務 / 会計 / 漕手 / マネージャー"
                  />
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {ROLE_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => updateCurrent({ role: preset.label, officer: preset.officer })}
                        className={cn(
                          "cursor-pointer rounded-full px-2 py-0.5 text-[10px] font-bold transition",
                          current.role === preset.label
                            ? "bg-enji text-white"
                            : "bg-paper text-nezumi-dark ring-1 ring-black/8 hover:text-enji",
                        )}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </Field>
                <Field guide="④" label="学年" required>
                  <SelectInput
                    value={GRADES.includes(current.grade) ? current.grade : "1年"}
                    onChange={(grade) => updateCurrent({ grade })}
                    options={GRADES.map((g) => ({ value: g, label: g }))}
                  />
                </Field>
                <Field guide="④" label="所属学部" required>
                  <SelectInput
                    value={FACULTIES.includes(current.faculty) ? current.faculty : "工学部"}
                    onChange={(faculty) => updateCurrent({ faculty })}
                    options={FACULTIES.map((f) => ({ value: f, label: f }))}
                  />
                </Field>
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl bg-enji-light/50 px-3.5 py-2.5 text-xs font-bold text-enji">
                <input
                  type="checkbox"
                  checked={Boolean(current.officer)}
                  onChange={(e) => updateCurrent({ officer: e.target.checked })}
                  className="h-4 w-4 accent-[#7A2332]"
                />
                幹部メンバーとして臙脂色バッジで強調する（主将・副将・副代表・主務・会計など）
              </label>

              <Field guide="⑤" label="詳細モーダル用の学部・学科・コース">
                <TextInput
                  value={current.department ?? ""}
                  onChange={(department) => updateCurrent({ department: department || undefined })}
                  placeholder="例：工学部 総合工学科 共生応用化学コース"
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field guide="⑤" label="出身高校">
                  <TextInput
                    value={current.highSchool ?? ""}
                    onChange={(highSchool) => updateCurrent({ highSchool: highSchool || undefined })}
                    placeholder="例：県立千葉高校"
                  />
                </Field>
                <Field guide="⑤" label="出身部活・スポーツ歴">
                  <TextInput
                    value={current.sportsHistory ?? ""}
                    onChange={(sportsHistory) =>
                      updateCurrent({ sportsHistory: sportsHistory || undefined })
                    }
                    placeholder="例：野球部（中・高）"
                  />
                </Field>
              </div>

              <Field guide="⑤" label="趣味・好物">
                <TextInput
                  value={current.hobbies ?? ""}
                  onChange={(hobbies) => updateCurrent({ hobbies: hobbies || undefined })}
                  placeholder="例：サイクリング、ラーメン巡り"
                />
              </Field>

              <Field guide="⑥" label="紹介コメント（クリックした詳細画面に表示・改行OK）">
                <TextArea
                  rows={4}
                  value={current.bio ?? ""}
                  onChange={(bio) => updateCurrent({ bio: bio || undefined })}
                  placeholder="一言や意気込みを入力..."
                />
              </Field>
            </div>
          ) : null}
        </div>

        {/* 右：リアルタイムプレビュー（カード／クリック時の詳細モーダル＋自動連動実績） */}
        <div className="xl:col-span-5">
          {current && (
            <AdminPreviewPanel
              title="部員紹介 ライブプレビュー"
              subtitle="一覧カードとクリック時の詳細画面をリアルタイム確認"
              previewUrl="chibaunivcrew.vercel.app/about#members"
              modes={[
                { id: "modal", label: "詳細モーダル" },
                { id: "card", label: "一覧カード" },
              ]}
              activeMode={previewMode}
              onChangeMode={setPreviewMode}
              legend={[
                { num: "①", label: "顔写真" },
                { num: "②", label: "役職バッジ" },
                { num: "③", label: "氏名・かな" },
                { num: "④", label: "学年・学部" },
                { num: "⑤", label: "詳細プロフィール" },
                { num: "⑥", label: "紹介コメント" },
                { num: "⑦", label: "大会実績(自動)" },
              ]}
            >
              {(showGuides) => {
                const imgSrc = resolvePreviewSrc(current.image.src, stagedPreviews);
                if (previewMode === "card") {
                  return (
                    <div className="mx-auto max-w-[260px] overflow-hidden rounded-2xl bg-[#fdfbf7] shadow-md ring-1 ring-black/8">
                      <div className="relative aspect-square overflow-hidden bg-paper">
                        {imgSrc && (
                          <img
                            src={imgSrc}
                            alt=""
                            className="h-full w-full object-cover"
                            style={{
                              objectPosition: `${posX}% ${posY}%`,
                              transform: scale > 1 ? `scale(${scale})` : undefined,
                              transformOrigin: `${posX}% ${posY}%`,
                            }}
                          />
                        )}
                        <span
                          className={cn(
                            "absolute left-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white shadow",
                            memberBadgeClass(current),
                          )}
                        >
                          {current.role}
                        </span>
                        <div className="absolute right-2 top-2">
                          <PreviewPin num="②" show={showGuides} />
                        </div>
                        <div className="absolute bottom-2 left-2">
                          <PreviewPin num="①" label="顔写真" show={showGuides} />
                        </div>
                      </div>
                      <div className="p-4">
                        <p className="text-[11px] font-bold text-enji">{current.role}</p>
                        <div className="mt-0.5 flex items-center gap-1.5">
                          <p className="font-serif text-base font-bold text-ink">{current.name}</p>
                          <PreviewPin num="③" show={showGuides} />
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-nezumi-dark">
                          <span className="rounded bg-paper px-2 py-0.5 font-bold text-ink/80 ring-1 ring-black/5">
                            {current.grade}
                          </span>
                          <span>{current.faculty}</span>
                          <PreviewPin num="④" show={showGuides} />
                        </div>
                      </div>
                    </div>
                  );
                }

                return (
                  <div className="overflow-hidden rounded-2xl bg-[#fdfbf7] shadow-md ring-1 ring-black/8">
                    <div className="relative flex h-44 items-center justify-center overflow-hidden bg-[#14171d]">
                      {imgSrc && (
                        <>
                          <img
                            src={imgSrc}
                            alt=""
                            className="absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-xl"
                          />
                          <img
                            src={imgSrc}
                            alt=""
                            className="relative z-10 max-h-40 w-auto max-w-full object-contain p-2"
                          />
                        </>
                      )}
                      <div className="absolute left-2 top-2 z-20">
                        <PreviewPin num="①" label="フル写真" show={showGuides} />
                      </div>
                    </div>
                    <div className="space-y-4 p-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={cn(
                              "rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white",
                              memberBadgeClass(current),
                            )}
                          >
                            {current.role}
                          </span>
                          <PreviewPin num="②" show={showGuides} />
                          <span className="rounded-full bg-[#ece4d6] px-2.5 py-0.5 text-[11px] font-bold text-ink/80">
                            {current.grade}
                          </span>
                          <PreviewPin num="④" show={showGuides} />
                        </div>
                        <div className="mt-2 flex items-center gap-1.5">
                          <p className="font-serif text-xl font-bold text-ink">{current.name}</p>
                          <PreviewPin num="③" show={showGuides} />
                        </div>
                        {current.kana && (
                          <p className="text-[11px] text-nezumi">{current.kana}</p>
                        )}
                      </div>

                      <dl className="space-y-2 border-y border-black/8 py-3 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-nezumi">詳細プロフィール</span>
                          <PreviewPin num="⑤" show={showGuides} />
                        </div>
                        <div className="flex gap-2">
                          <dt className="flex w-20 shrink-0 items-center gap-1 font-bold text-nezumi-dark">
                            <GraduationCap className="h-3.5 w-3.5 text-enji" />
                            所属
                          </dt>
                          <dd className="text-ink">{current.department ?? current.faculty}</dd>
                        </div>
                        {current.highSchool && (
                          <div className="flex gap-2">
                            <dt className="flex w-20 shrink-0 items-center gap-1 font-bold text-nezumi-dark">
                              <School className="h-3.5 w-3.5 text-enji" />
                              出身高校
                            </dt>
                            <dd className="text-ink">{current.highSchool}</dd>
                          </div>
                        )}
                        {current.sportsHistory && (
                          <div className="flex gap-2">
                            <dt className="flex w-20 shrink-0 items-center gap-1 font-bold text-nezumi-dark">
                              <Dumbbell className="h-3.5 w-3.5 text-enji" />
                              出身部活
                            </dt>
                            <dd className="text-ink">{current.sportsHistory}</dd>
                          </div>
                        )}
                        {current.hobbies && (
                          <div className="flex gap-2">
                            <dt className="flex w-20 shrink-0 items-center gap-1 font-bold text-nezumi-dark">
                              <Heart className="h-3.5 w-3.5 text-enji" />
                              趣味・好物
                            </dt>
                            <dd className="text-ink">{current.hobbies}</dd>
                          </div>
                        )}
                      </dl>

                      {current.bio && (
                        <div className="rounded-xl bg-[#ece4d6]/75 p-3">
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-display text-[10px] tracking-[0.2em] text-enji">
                              PROFILE &amp; MESSAGE
                            </p>
                            <PreviewPin num="⑥" show={showGuides} />
                          </div>
                          <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-ink/90">
                            {current.bio}
                          </p>
                        </div>
                      )}

                      {/* 自動連動される大会実績プレビュー */}
                      <div className="border-t border-black/8 pt-3">
                        <div className="flex items-center justify-between gap-2">
                          <p className="inline-flex items-center gap-1 text-xs font-bold text-ink">
                            <Trophy className="h-3.5 w-3.5 text-enji" />
                            大会実績（自動連動・{currentRaces.length}件）
                          </p>
                          <PreviewPin num="⑦" label="自動表示" show={showGuides} />
                        </div>
                        {currentRaces.length > 0 ? (
                          <ul className="mt-2 space-y-1.5">
                            {currentRaces.slice(0, 3).map((r, i) => (
                              <li
                                key={i}
                                className={cn(
                                  "rounded-lg border px-2.5 py-1.5 text-[11px]",
                                  r.highlight
                                    ? "border-enji/25 bg-enji-light/55"
                                    : "border-black/8 bg-[#ece4d6]/55",
                                )}
                              >
                                <p className="truncate font-bold text-ink">
                                  <span className="mr-1 rounded bg-ink px-1 py-0.5 font-display text-[9px] text-white">
                                    {r.year}
                                  </span>
                                  {r.competition}
                                </p>
                                <div className="mt-0.5 flex items-center justify-between gap-2">
                                  <span className="truncate text-nezumi-dark">{r.event}</span>
                                  <span
                                    className={cn(
                                      "shrink-0 font-bold",
                                      r.highlight ? "text-enji" : "text-ink",
                                    )}
                                  >
                                    {r.highlight && (
                                      <Star className="mr-0.5 inline h-2.5 w-2.5 fill-current" />
                                    )}
                                    {r.result}
                                  </span>
                                </div>
                              </li>
                            ))}
                            {currentRaces.length > 3 && (
                              <p className="text-center text-[10px] text-nezumi">
                                …ほか {currentRaces.length - 3}件（本番ではすべて展開可能）
                              </p>
                            )}
                          </ul>
                        ) : (
                          <p className="mt-1.5 text-[11px] text-nezumi">
                            戦績タブのクルー名に「{current.name}」を追加すると、ここに自動で表示されます。
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              }}
            </AdminPreviewPanel>
          )}
        </div>
      </div>
    </div>
  );
}
