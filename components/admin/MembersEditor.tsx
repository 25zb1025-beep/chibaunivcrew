"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, GraduationCap, Plus, Trash2, Users } from "lucide-react";
import type { Member } from "@/lib/data";
import { cn } from "@/lib/utils";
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
  profileMemberCount,
  onChange,
  onSyncMemberCount,
  stagedPreviews,
  onStageImage,
}: {
  members: Member[];
  profileMemberCount: number;
  onChange: (next: Member[]) => void;
  onSyncMemberCount: (count: number) => void;
  stagedPreviews: Record<string, string>;
  onStageImage: (upload: StagedUpload) => void;
}) {
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const current = members[selectedIdx] ?? null;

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

  return (
    <div className="space-y-5">
      {/* 上部アクションバー */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/8 bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={addMember}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-enji px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-enji-dark"
          >
            <Plus className="h-4 w-4" aria-hidden />
            新入部員を追加
          </button>
          <button
            type="button"
            onClick={promoteAllGrades}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-black/15 bg-paper px-3.5 py-2 text-xs font-bold text-ink transition hover:border-enji hover:text-enji"
          >
            <GraduationCap className="h-4 w-4 text-enji" aria-hidden />
            新年度：全員の学年を1つ上げる
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-nezumi-dark">
            登録部員：<strong className="text-ink">{members.length}名</strong>
            （トップ表記：{profileMemberCount}名）
          </span>
          {members.length !== profileMemberCount && (
            <button
              type="button"
              onClick={() => onSyncMemberCount(members.length)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-enji-light px-2.5 py-1 font-bold text-enji hover:bg-enji hover:text-white"
            >
              <Users className="h-3.5 w-3.5" aria-hidden />
              トップ表記も{members.length}名に揃える
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* 左：部員カード一覧 */}
        <div className="grid max-h-[75vh] grid-cols-2 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-2">
          {members.map((m, idx) => {
            const thumb = resolvePreviewSrc(m.image.src, stagedPreviews);
            const active = idx === selectedIdx;
            return (
              <button
                key={`${m.name}-${idx}`}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={cn(
                  "flex cursor-pointer flex-col overflow-hidden rounded-2xl border bg-white text-left transition",
                  active
                    ? "border-enji ring-2 ring-enji/25 shadow-sm"
                    : "border-black/8 hover:border-enji/35",
                )}
              >
                <div className="relative aspect-square w-full overflow-hidden bg-paper">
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
                  <span
                    className={cn(
                      "absolute left-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-bold text-white",
                      memberBadgeClass(m),
                    )}
                  >
                    {m.role}
                  </span>
                </div>
                <div className="p-2.5">
                  <p className="truncate text-xs font-bold text-ink">{m.name}</p>
                  <p className="truncate text-[11px] text-nezumi">
                    {m.grade}・{m.faculty}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* 右：選択中メンバーの編集フォーム */}
        <div className="lg:col-span-7">
          {current ? (
            <div className="space-y-5 rounded-3xl border border-black/8 bg-white p-5 shadow-xs sm:p-7">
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
              <div className="grid gap-5 rounded-2xl bg-paper p-4 sm:grid-cols-2">
                <div>
                  <p className="mb-2 text-xs font-bold text-ink">カード表示プレビュー（1:1）</p>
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
                <Field label="氏名" required>
                  <TextInput
                    value={current.name}
                    onChange={(name) =>
                      updateCurrent({ name, image: { ...current.image, alt: name } })
                    }
                  />
                </Field>
                <Field label="ふりがな">
                  <TextInput
                    value={current.kana ?? ""}
                    onChange={(kana) => updateCurrent({ kana: kana || undefined })}
                    placeholder="例：ちば たろう"
                  />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="役職" required>
                  <TextInput
                    value={current.role}
                    onChange={(role) => updateCurrent({ role })}
                    placeholder="主将 / 副代表 / 主務 / 会計 / 漕手 / マネージャー"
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
                <Field label="学年" required>
                  <SelectInput
                    value={GRADES.includes(current.grade) ? current.grade : "1年"}
                    onChange={(grade) => updateCurrent({ grade })}
                    options={GRADES.map((g) => ({ value: g, label: g }))}
                  />
                </Field>
                <Field label="所属学部" required>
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
                幹部メンバーとして臙脂色バッジで強調する（主将・副代表・主務・会計など）
              </label>

              <Field label="詳細モーダル用の学部・学科・コース">
                <TextInput
                  value={current.department ?? ""}
                  onChange={(department) => updateCurrent({ department: department || undefined })}
                  placeholder="例：工学部 総合工学科 共生応用化学コース"
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="出身高校">
                  <TextInput
                    value={current.highSchool ?? ""}
                    onChange={(highSchool) => updateCurrent({ highSchool: highSchool || undefined })}
                    placeholder="例：県立千葉高校"
                  />
                </Field>
                <Field label="出身部活・スポーツ歴">
                  <TextInput
                    value={current.sportsHistory ?? ""}
                    onChange={(sportsHistory) =>
                      updateCurrent({ sportsHistory: sportsHistory || undefined })
                    }
                    placeholder="例：野球部（中・高）"
                  />
                </Field>
              </div>

              <Field label="趣味・好物">
                <TextInput
                  value={current.hobbies ?? ""}
                  onChange={(hobbies) => updateCurrent({ hobbies: hobbies || undefined })}
                  placeholder="例：サイクリング、ラーメン巡り"
                />
              </Field>

              <Field label="紹介コメント（クリックした詳細画面に表示・改行OK）">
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
      </div>
    </div>
  );
}
