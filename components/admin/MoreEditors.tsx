"use client";

import { useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ChevronDown,
  ExternalLink,
  HandHeart,
  Landmark,
  Link2,
  Mail,
  Plus,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import {
  resolveCaptainName,
  type ClubProfile,
  type FAQ,
  type HistoryChapter,
  type HistoryChapterId,
  type HistoryItem,
  type Member,
  type RecruitPhoto,
  type ScheduleItem,
  type SiteConfig,
  type SupportConfig,
} from "@/lib/data";
import { cn } from "@/lib/utils";
import { AdminPreviewPanel, PreviewPin } from "./AdminPreviewKit";
import { Field, PhotoUploader, SelectInput, TextArea, TextInput } from "./AdminPrimitives";
import { prepareImageUpload, resolvePreviewSrc, type StagedUpload } from "./imageUpload";

/* ============================================================
 * 1. 年間スケジュール編集（リアルタイムプレビュー＋対応ガイド付き）
 * ============================================================ */
export function ScheduleEditor({
  items,
  onChange,
  stagedPreviews,
  onStageImage,
}: {
  items: ScheduleItem[];
  onChange: (next: ScheduleItem[]) => void;
  stagedPreviews: Record<string, string>;
  onStageImage: (upload: StagedUpload) => void;
}) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [previewMode, setPreviewMode] = useState("modal");
  const fileRef = useRef<HTMLInputElement>(null);
  const current = items[selectedIdx] ?? null;

  const updateCurrent = (patch: Partial<ScheduleItem>) => {
    onChange(items.map((item, i) => (i === selectedIdx ? { ...item, ...patch } : item)));
  };

  const handleAddPhotos = async (files: FileList | null) => {
    if (!files || !current) return;
    const added = [];
    for (const file of Array.from(files)) {
      const upload = await prepareImageUpload(file, "events", `event-${selectedIdx}`);
      onStageImage(upload);
      added.push({ src: upload.publicPath, alt: `${current.title}の写真` });
    }
    updateCurrent({ photos: [...(current.photos ?? []), ...added] });
    if (fileRef.current) fileRef.current.value = "";
  };

  const setAsCover = (photoIdx: number) => {
    if (!current?.photos) return;
    const picked = current.photos[photoIdx];
    const rest = current.photos.filter((_, i) => i !== photoIdx);
    updateCurrent({ photos: [picked, ...rest] });
  };

  const coverSrc = resolvePreviewSrc(current?.photos?.[0]?.src, stagedPreviews);

  return (
    <div className="space-y-5">
      {/* 上部：横スクロール 年間イベントセレクター */}
      <div className="rounded-3xl border border-black/8 bg-[#fdfbf7] p-4 shadow-[0_8px_24px_-18px_rgba(20,33,61,0.18)]">
        <div className="flex items-center gap-2">
          <span className="inline-block h-4 w-1 rounded-full bg-enji" />
          <p className="text-xs font-bold text-ink">
            編集する年間イベントを選ぶ
            <span className="ml-1.5 rounded-full bg-[#efe8dc] px-2 py-0.5 font-display text-[11px] font-semibold text-enji">
              {items.length}件
            </span>
          </p>
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1.5 [scrollbar-width:thin]">
          {items.map((ev, idx) => (
            <button
              key={`${ev.month}-${ev.title}-${idx}`}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={cn(
                "flex w-[178px] shrink-0 cursor-pointer items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-left transition",
                idx === selectedIdx
                  ? "border-enji bg-enji-light/45 shadow-sm ring-2 ring-enji/20"
                  : "border-black/8 bg-white hover:border-enji/35",
              )}
            >
              <div className="min-w-0">
                <span className="text-[10.5px] font-bold text-enji">{ev.month}</span>
                <p className="truncate text-xs font-bold text-ink">{ev.title}</p>
              </div>
              <span className="shrink-0 rounded-full bg-[#efe8dc] px-2 py-0.5 text-[10px] font-bold text-nezumi-dark">
                {ev.photos?.length ?? 0}枚
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* 下部：広々2ペイン（左7列編集 ＋ 右5列プレビュー） */}
      <div className="grid items-start gap-6 xl:grid-cols-12">
        {/* 左：編集フォーム */}
        <div className="xl:col-span-7">
          {current && (
            <div className="space-y-5 rounded-3xl border border-black/8 bg-[#fdfbf7] p-5 shadow-[0_8px_28px_-18px_rgba(20,33,61,0.18)] sm:p-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <Field guide="①" label="時期">
                <TextInput
                  value={current.month}
                  onChange={(month) => updateCurrent({ month })}
                />
              </Field>
              <div className="sm:col-span-2">
                <Field guide="②" label="イベント名">
                  <TextInput
                    value={current.title}
                    onChange={(title) => updateCurrent({ title })}
                  />
                </Field>
              </div>
            </div>

            <Field
              guide="③"
              label="一覧カードに表示する短い説明"
              hint="「部について」ページの年間スケジュール一覧に載る1〜2行の概要です"
            >
              <TextArea
                rows={2}
                value={current.description}
                onChange={(description) => updateCurrent({ description })}
              />
            </Field>

            <div className="space-y-3">
              <p className="flex items-center gap-1.5 text-xs font-bold text-ink">
                <span className="inline-grid h-5 min-w-5 place-items-center rounded-full bg-enji px-1 text-[10px] text-white">
                  ④
                </span>
                クリック時に表示される詳しい説明
              </p>
              {current.details.map((d, dIdx) => (
                <div key={dIdx} className="space-y-2 rounded-2xl bg-paper p-3.5">
                  {current.details.length > 1 && (
                    <TextInput
                      value={d.heading ?? ""}
                      onChange={(heading) =>
                        updateCurrent({
                          details: current.details.map((x, i) =>
                            i === dIdx ? { ...x, heading: heading || undefined } : x,
                          ),
                        })
                      }
                      placeholder="小見出し（任意）"
                    />
                  )}
                  <TextArea
                    rows={3}
                    value={d.text}
                    onChange={(text) =>
                      updateCurrent({
                        details: current.details.map((x, i) => (i === dIdx ? { ...x, text } : x)),
                      })
                    }
                  />
                </div>
              ))}
            </div>

            {/* 写真ギャラリー */}
            <div className="space-y-3 border-t border-black/8 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="flex items-center gap-1.5 text-sm font-bold text-ink">
                    <span className="inline-grid h-5 min-w-5 place-items-center rounded-full bg-enji px-1 text-[10px] text-white">
                      ⑤
                    </span>
                    イベント写真（1枚目がカードの表紙）
                  </p>
                  <p className="text-[11px] text-nezumi">
                    複数枚まとめて選択して追加できます。
                  </p>
                </div>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => void handleAddPhotos(e.target.files)}
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-enji px-3.5 py-2 text-xs font-bold text-white hover:bg-enji-dark"
                >
                  <Upload className="h-3.5 w-3.5" />
                  写真を追加
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {(current.photos ?? []).map((p, pIdx) => (
                  <div
                    key={`${p.src}-${pIdx}`}
                    className={cn(
                      "overflow-hidden rounded-2xl border bg-paper",
                      pIdx === 0 ? "border-enji ring-2 ring-enji/20" : "border-black/10",
                    )}
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden">
                      <img
                        src={resolvePreviewSrc(p.src, stagedPreviews)}
                        alt={p.alt}
                        className="h-full w-full object-cover"
                      />
                      {pIdx === 0 && (
                        <span className="absolute left-2 top-2 rounded-full bg-enji px-2 py-0.5 text-[10px] font-bold text-white">
                          表紙
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-1 bg-white p-2">
                      {pIdx > 0 ? (
                        <button
                          type="button"
                          onClick={() => setAsCover(pIdx)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-enji-light px-2 py-1 text-[10px] font-bold text-enji hover:bg-enji hover:text-white"
                        >
                          <Star className="h-3 w-3" />
                          表紙に
                        </button>
                      ) : (
                        <span className="text-[10px] font-bold text-enji">現在の表紙</span>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          updateCurrent({
                            photos: (current.photos ?? []).filter((_, i) => i !== pIdx),
                          })
                        }
                        aria-label="写真を削除"
                        className="grid h-7 w-7 cursor-pointer place-items-center rounded-lg text-red-500 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 右：年間スケジュール ライブプレビュー */}
      <div className="xl:col-span-5">
        {current && (
          <AdminPreviewPanel
            title="年間スケジュール ライブプレビュー"
            subtitle="一覧カードとクリック時の詳細モーダルを確認できます"
            previewUrl="chibaunivcrew.vercel.app/about#schedule"
            modes={[
              { id: "modal", label: "詳細モーダル" },
              { id: "card", label: "一覧カード" },
            ]}
            activeMode={previewMode}
            onChangeMode={setPreviewMode}
            legend={[
              { num: "①", label: "時期" },
              { num: "②", label: "イベント名" },
              { num: "③", label: "短い説明(一覧)" },
              { num: "④", label: "詳しい説明(詳細)" },
              { num: "⑤", label: "写真(1枚目が表紙)" },
            ]}
          >
            {(showGuides) =>
              previewMode === "card" ? (
                <div className="mx-auto max-w-[290px] overflow-hidden rounded-2xl bg-[#fdfbf7] shadow-md ring-1 ring-black/8">
                  <div className="relative aspect-[16/10] bg-paper">
                    {coverSrc ? (
                      <img src={coverSrc} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="grid h-full place-items-center text-xs text-nezumi">
                        写真未設定
                      </div>
                    )}
                    <span className="absolute left-2.5 top-2.5 rounded-full bg-enji px-2.5 py-0.5 text-[10px] font-bold text-white">
                      {current.month}
                    </span>
                    <div className="absolute right-2 top-2">
                      <PreviewPin num="①" show={showGuides} />
                    </div>
                    <div className="absolute bottom-2 left-2">
                      <PreviewPin num="⑤" label="表紙" show={showGuides} />
                    </div>
                  </div>
                  <div className="space-y-2 p-4">
                    <div className="flex items-start gap-1.5">
                      <PreviewPin num="②" show={showGuides} className="mt-0.5 shrink-0" />
                      <p className="font-serif text-sm font-bold text-ink">{current.title}</p>
                    </div>
                    <div className="flex items-start gap-1.5">
                      <PreviewPin num="③" show={showGuides} className="mt-0.5 shrink-0" />
                      <p className="text-xs leading-relaxed text-nezumi-dark">
                        {current.description}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="overflow-hidden rounded-2xl bg-[#fdfbf7] shadow-md ring-1 ring-black/8">
                  <div className="relative bg-[#14171d] p-2">
                    {coverSrc ? (
                      <img
                        src={coverSrc}
                        alt=""
                        className="aspect-[16/10] w-full rounded-lg object-cover"
                      />
                    ) : (
                      <div className="grid aspect-[16/10] place-items-center text-xs text-white/60">
                        写真未設定
                      </div>
                    )}
                    <div className="absolute left-3 top-3">
                      <PreviewPin
                        num="⑤"
                        label={`ギャラリー(${current.photos?.length ?? 0}枚)`}
                        show={showGuides}
                      />
                    </div>
                    {(current.photos?.length ?? 0) > 1 && (
                      <div className="mt-2 flex gap-1 overflow-x-auto">
                        {(current.photos ?? []).slice(0, 6).map((p, i) => (
                          <img
                            key={`${p.src}-${i}`}
                            src={resolvePreviewSrc(p.src, stagedPreviews)}
                            alt=""
                            className={cn(
                              "h-9 w-12 shrink-0 rounded object-cover ring-1",
                              i === 0 ? "ring-[#f3dc8b]" : "ring-white/20 opacity-70",
                            )}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="space-y-3 p-4">
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-full bg-enji px-2.5 py-0.5 text-[10px] font-bold text-white">
                        {current.month}
                      </span>
                      <PreviewPin num="①" show={showGuides} />
                    </div>
                    <div className="flex items-start gap-1.5">
                      <PreviewPin num="②" show={showGuides} className="mt-0.5 shrink-0" />
                      <h4 className="font-serif text-base font-bold text-ink">{current.title}</h4>
                    </div>
                    <div className="space-y-2 border-t border-black/8 pt-3">
                      <PreviewPin num="④" label="詳しい説明" show={showGuides} />
                      {current.details.map((d, i) => (
                        <div key={i} className="space-y-1">
                          {d.heading && (
                            <p className="text-xs font-bold text-enji">{d.heading}</p>
                          )}
                          <p className="text-xs leading-relaxed text-ink/90">{d.text}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )
            }
          </AdminPreviewPanel>
        )}
      </div>
    </div>
    </div>
  );
}

/* ============================================================
 * 2. 部の歴史（年表）編集（リアルタイムプレビュー＋対応ガイド付き）
 * ============================================================ */
export function HistoryEditor({
  items,
  chapters,
  onChange,
  stagedPreviews,
  onStageImage,
}: {
  items: HistoryItem[];
  chapters: HistoryChapter[];
  onChange: (next: HistoryItem[]) => void;
  stagedPreviews: Record<string, string>;
  onStageImage: (upload: StagedUpload) => void;
}) {
  const [selectedIdx, setSelectedIdx] = useState(items.length - 1);
  const current = items[selectedIdx] ?? null;

  const updateCurrent = (patch: Partial<HistoryItem>) => {
    onChange(items.map((item, i) => (i === selectedIdx ? { ...item, ...patch } : item)));
  };

  const addHistory = () => {
    const fresh: HistoryItem = {
      year: new Date().getFullYear() + 1,
      chapter: "ch6",
      title: "新しい歴史の節目",
      description: "出来事の説明をここに入力してください。",
      major: true,
    };
    const next = [...items, fresh];
    onChange(next);
    setSelectedIdx(next.length - 1);
  };

  const deleteCurrent = () => {
    if (!current) return;
    if (!window.confirm(`${current.yearLabel ?? current.year}年「${current.title}」を削除しますか？`))
      return;
    const next = items.filter((_, i) => i !== selectedIdx);
    onChange(next);
    setSelectedIdx(Math.max(0, Math.min(selectedIdx, next.length - 1)));
  };

  const currentChapter = chapters.find((c) => c.id === current?.chapter);
  const previewPhoto = current?.images?.[0] ?? current?.image;
  const previewPhotoSrc = resolvePreviewSrc(previewPhoto?.src, stagedPreviews);

  return (
    <div className="space-y-5">
      {/* 上部：横スクロール 年表タイムラインセレクター＋追加バー */}
      <div className="rounded-3xl border border-black/8 bg-[#fdfbf7] p-4 shadow-[0_8px_24px_-18px_rgba(20,33,61,0.18)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-block h-4 w-1 rounded-full bg-enji" />
            <p className="text-xs font-bold text-ink">
              編集する歴史の年を選ぶ
              <span className="ml-1.5 rounded-full bg-[#efe8dc] px-2 py-0.5 font-display text-[11px] font-semibold text-enji">
                {items.length}件
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={addHistory}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-enji px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-enji-dark"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden />
            新しい年を追加
          </button>
        </div>

        <div className="mt-3 flex gap-2 overflow-x-auto pb-1.5 [scrollbar-width:thin]">
          {items.map((h, idx) => (
            <button
              key={`${h.year}-${idx}`}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={cn(
                "w-[168px] shrink-0 cursor-pointer rounded-2xl border px-3 py-2 text-left transition",
                idx === selectedIdx
                  ? "border-enji bg-enji-light/45 shadow-sm ring-2 ring-enji/20"
                  : "border-black/8 bg-white hover:border-enji/35",
              )}
            >
              <div className="flex items-center gap-1.5">
                <span className="font-display text-sm font-semibold text-enji">
                  {h.yearLabel ?? h.year}
                </span>
                {h.major && (
                  <span className="rounded bg-enji px-1.5 py-0.5 text-[9px] font-bold text-white">
                    メイン
                  </span>
                )}
              </div>
              <p className="mt-0.5 truncate text-[11.5px] font-bold text-ink">{h.title}</p>
            </button>
          ))}
        </div>
      </div>

      {/* 下部：広々2ペイン（左7列編集 ＋ 右5列プレビュー） */}
      <div className="grid items-start gap-6 xl:grid-cols-12">
        {/* 左：編集フォーム */}
        <div className="xl:col-span-7">
          {current && (
            <div className="space-y-5 rounded-3xl border border-black/8 bg-[#fdfbf7] p-5 shadow-[0_8px_28px_-18px_rgba(20,33,61,0.18)] sm:p-6">
            <div className="flex items-center justify-between border-b border-black/5 pb-4">
              <p className="font-serif text-base font-bold text-ink sm:text-lg">
                {current.yearLabel ?? current.year}年：{current.title}
              </p>
              <button
                type="button"
                onClick={deleteCurrent}
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-red-200 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                削除
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <Field guide="①" label="西暦（並び替え用）" required>
                <TextInput
                  type="number"
                  value={current.year}
                  onChange={(v) => updateCurrent({ year: Number(v) || new Date().getFullYear() })}
                />
              </Field>
              <Field guide="①" label="表示年（任意）" hint="例：1969–70">
                <TextInput
                  value={current.yearLabel ?? ""}
                  onChange={(v) => updateCurrent({ yearLabel: v || undefined })}
                />
              </Field>
              <Field guide="②" label="章（時代）">
                <SelectInput
                  value={current.chapter}
                  onChange={(chapter) => updateCurrent({ chapter: chapter as HistoryChapterId })}
                  options={chapters.map((c) => ({ value: c.id, label: `${c.period} ${c.title}` }))}
                />
              </Field>
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl bg-enji-light/50 px-3.5 py-2.5 text-xs font-bold text-enji">
              <input
                type="checkbox"
                checked={Boolean(current.major)}
                onChange={(e) => updateCurrent({ major: e.target.checked })}
                className="h-4 w-4 accent-[#7A2332]"
              />
              大きな節目として最初から大きく展開表示する（OFFにするとクリック開閉カードになります）
            </label>

            <Field guide="③" label="見出し（タイトル）" required>
              <TextInput
                value={current.title}
                onChange={(title) => updateCurrent({ title })}
              />
            </Field>

            <Field guide="④" label="説明文" required>
              <TextArea
                rows={3}
                value={current.description}
                onChange={(description) => updateCurrent({ description })}
              />
            </Field>

            <Field guide="⑤" label="詳しいエピソード（任意・開閉ボタンで表示）">
              <TextArea
                rows={3}
                value={current.details ?? ""}
                onChange={(details) => updateCurrent({ details: details || undefined })}
              />
            </Field>

            {!current.images && (
              <div className="space-y-3 border-t border-black/8 pt-4">
                <Field guide="⑥" label="歴史写真（任意）">
                  <PhotoUploader
                    src={current.image?.src}
                    stagedPreviews={stagedPreviews}
                    folder="history"
                    prefix={`history-${current.year}`}
                    aspect="auto"
                    onUploaded={(upload) => {
                      onStageImage(upload);
                      updateCurrent({
                        image: {
                          src: upload.publicPath,
                          alt: current.title,
                          caption: current.image?.caption ?? `${current.title}（${current.year}年）`,
                          archival: current.image?.archival,
                        },
                      });
                    }}
                  />
                </Field>
                {current.image?.src && (
                  <Field guide="⑥" label="写真のキャプション（説明）">
                    <TextInput
                      value={current.image.caption ?? ""}
                      onChange={(caption) =>
                        updateCurrent({ image: { ...current.image!, caption } })
                      }
                    />
                  </Field>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 右：年表タイムライン ライブプレビュー */}
      <div className="xl:col-span-5">
        {current && (
          <AdminPreviewPanel
            title="部の歴史 ライブプレビュー"
            subtitle={
              current.major
                ? "大きな節目（常時展開）としての見え方"
                : "サブの年（クリック展開カード）としての見え方"
            }
            previewUrl="chibaunivcrew.vercel.app/history"
            legend={[
              { num: "①", label: "西暦・表示年" },
              { num: "②", label: "所属する章" },
              { num: "③", label: "見出し" },
              { num: "④", label: "説明文" },
              { num: "⑤", label: "詳しいエピソード" },
              { num: "⑥", label: "写真・キャプション" },
            ]}
          >
            {(showGuides) => (
              <div className="space-y-3">
                {currentChapter && (
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-enji/15 bg-[#ece4d6] px-3 py-2 text-[11px]">
                    <span className="font-bold text-ink">
                      <span className="mr-1.5 font-display text-enji">{currentChapter.number}</span>
                      {currentChapter.title}
                    </span>
                    <PreviewPin num="②" show={showGuides} />
                  </div>
                )}

                <div className="relative rounded-2xl bg-[#fdfbf7] p-4 shadow-md ring-1 ring-black/8">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "font-display font-semibold leading-none text-enji",
                        current.major ? "text-4xl" : "text-2xl",
                      )}
                    >
                      {current.yearLabel ?? current.year}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-full bg-enji-light px-2 py-0.5 text-[10px] font-bold text-enji">
                        {current.major ? "常時表示" : "クリック開閉"}
                      </span>
                      <PreviewPin num="①" show={showGuides} />
                    </div>
                  </div>

                  <div className="mt-2.5 flex items-start gap-1.5">
                    <PreviewPin num="③" show={showGuides} className="mt-0.5 shrink-0" />
                    <h4 className="font-serif text-base font-bold text-ink">{current.title}</h4>
                  </div>

                  <div className="mt-2 flex items-start gap-1.5">
                    <PreviewPin num="④" show={showGuides} className="mt-0.5 shrink-0" />
                    <p className="text-xs leading-relaxed text-nezumi-dark">
                      {current.description}
                    </p>
                  </div>

                  {current.details && (
                    <div className="mt-3 rounded-xl border border-enji/15 bg-enji-light/50 p-3 text-xs leading-relaxed text-ink/85">
                      <div className="mb-1 flex items-center justify-between">
                        <span className="text-[10px] font-bold text-enji">当時のエピソード</span>
                        <PreviewPin num="⑤" show={showGuides} />
                      </div>
                      {current.details}
                    </div>
                  )}

                  {previewPhotoSrc && (
                    <figure className="mt-3 overflow-hidden rounded-xl bg-white p-1.5 shadow-xs ring-1 ring-black/10">
                      <div className="relative">
                        <img
                          src={previewPhotoSrc}
                          alt=""
                          className="block h-auto w-full rounded-lg object-cover"
                        />
                        <div className="absolute left-2 top-2">
                          <PreviewPin num="⑥" label="歴史写真" show={showGuides} />
                        </div>
                      </div>
                      {previewPhoto?.caption && (
                        <figcaption className="px-1.5 pb-0.5 pt-2 text-[11px] text-nezumi-dark">
                          {previewPhoto.caption}
                        </figcaption>
                      )}
                    </figure>
                  )}
                </div>
              </div>
            )}
          </AdminPreviewPanel>
        )}
      </div>
    </div>
    </div>
  );
}

/* ============================================================
 * 3. 新歓・入部（/recruit）＆ FAQ 編集（リアルタイムプレビュー付き）
 * ============================================================ */
export function RecruitEditor({
  photos,
  points,
  steps,
  faqs,
  onChangePhotos,
  onChangePoints,
  onChangeSteps,
  onChangeFaqs,
  stagedPreviews,
  onStageImage,
}: {
  photos: RecruitPhoto[];
  points: { title: string; text: string }[];
  steps: { title: string; text: string }[];
  faqs: FAQ[];
  onChangePhotos: (next: RecruitPhoto[]) => void;
  onChangePoints: (next: { title: string; text: string }[]) => void;
  onChangeSteps: (next: { title: string; text: string }[]) => void;
  onChangeFaqs: (next: FAQ[]) => void;
  stagedPreviews: Record<string, string>;
  onStageImage: (upload: StagedUpload) => void;
}) {
  const [previewSection, setPreviewSection] = useState("photos");
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const currentPreviewPhoto = photos[activePhotoIdx] ?? photos[0];

  return (
    <div className="grid items-start gap-6 xl:grid-cols-12">
      {/* 左：編集フォーム */}
      <div className="space-y-6 xl:col-span-7">
        {/* 新歓写真3枚 */}
        <section
          onClick={() => setPreviewSection("photos")}
          className="space-y-4 rounded-3xl border border-black/8 bg-[#fdfbf7] p-5 shadow-[0_8px_24px_-18px_rgba(20,33,61,0.18)] sm:p-6"
        >
          <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-ink">
            <span className="inline-grid h-6 w-6 place-items-center rounded-full bg-enji text-xs text-white">
              ①
            </span>
            新歓ページの写真3枚（切替ビューアー）
          </h3>
          <div className="grid gap-4 md:grid-cols-3">
            {photos.map((p, idx) => (
              <div
                key={p.id}
                onFocus={() => setActivePhotoIdx(idx)}
                onClick={() => setActivePhotoIdx(idx)}
                className={cn(
                  "space-y-3 rounded-2xl bg-paper p-3.5 ring-1 transition",
                  idx === activePhotoIdx ? "ring-enji/45" : "ring-transparent",
                )}
              >
                <p className="font-display text-xs font-semibold text-enji">PHOTO 0{idx + 1}</p>
                <PhotoUploader
                  src={p.image.src}
                  stagedPreviews={stagedPreviews}
                  folder="recruit"
                  prefix={`recruit-${p.id}`}
                  onUploaded={(upload) => {
                    onStageImage(upload);
                    onChangePhotos(
                      photos.map((x, i) =>
                        i === idx
                          ? { ...x, image: { src: upload.publicPath, alt: x.title } }
                          : x,
                      ),
                    );
                  }}
                />
                <Field guide="①" label="タイトル">
                  <TextInput
                    value={p.title}
                    onChange={(title) =>
                      onChangePhotos(photos.map((x, i) => (i === idx ? { ...x, title } : x)))
                    }
                  />
                </Field>
                <Field guide="①" label="説明文">
                  <TextArea
                    rows={3}
                    value={p.caption}
                    onChange={(caption) =>
                      onChangePhotos(photos.map((x, i) => (i === idx ? { ...x, caption } : x)))
                    }
                  />
                </Field>
              </div>
            ))}
          </div>
        </section>

        {/* 漕艇部の魅力4カード */}
        <section
          onClick={() => setPreviewSection("points")}
          className="space-y-4 rounded-3xl border border-black/8 bg-[#fdfbf7] p-5 shadow-[0_8px_24px_-18px_rgba(20,33,61,0.18)] sm:p-6"
        >
          <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-ink">
            <span className="inline-grid h-6 w-6 place-items-center rounded-full bg-enji text-xs text-white">
              ②
            </span>
            漕艇部の魅力（4つのカード）
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {points.map((pt, idx) => (
              <div key={idx} className="space-y-3 rounded-2xl bg-paper p-4">
                <span className="font-display text-lg font-bold text-enji">0{idx + 1}</span>
                <Field guide="②" label="見出し">
                  <TextInput
                    value={pt.title}
                    onChange={(title) =>
                      onChangePoints(points.map((x, i) => (i === idx ? { ...x, title } : x)))
                    }
                  />
                </Field>
                <Field guide="②" label="本文">
                  <TextArea
                    rows={3}
                    value={pt.text}
                    onChange={(text) =>
                      onChangePoints(points.map((x, i) => (i === idx ? { ...x, text } : x)))
                    }
                  />
                </Field>
              </div>
            ))}
          </div>
        </section>

        {/* 見学の流れ */}
        <section
          onClick={() => setPreviewSection("steps")}
          className="space-y-4 rounded-3xl border border-black/8 bg-[#fdfbf7] p-5 shadow-[0_8px_24px_-18px_rgba(20,33,61,0.18)] sm:p-6"
        >
          <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-ink">
            <span className="inline-grid h-6 w-6 place-items-center rounded-full bg-enji text-xs text-white">
              ③
            </span>
            見学・試乗会の流れ
          </h3>
          <div className="space-y-3">
            {steps.map((st, idx) => (
              <div key={idx} className="grid gap-3 rounded-2xl bg-paper p-4 sm:grid-cols-12">
                <div className="sm:col-span-4">
                  <Field guide="③" label={`ステップ 0${idx + 1}`}>
                    <TextInput
                      value={st.title}
                      onChange={(title) =>
                        onChangeSteps(steps.map((x, i) => (i === idx ? { ...x, title } : x)))
                      }
                    />
                  </Field>
                </div>
                <div className="sm:col-span-8">
                  <Field label="説明">
                    <TextInput
                      value={st.text}
                      onChange={(text) =>
                        onChangeSteps(steps.map((x, i) => (i === idx ? { ...x, text } : x)))
                      }
                    />
                  </Field>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* よくある質問（FAQ） */}
        <section
          onClick={() => setPreviewSection("faqs")}
          className="space-y-4 rounded-3xl border border-black/8 bg-[#fdfbf7] p-5 shadow-[0_8px_24px_-18px_rgba(20,33,61,0.18)] sm:p-6"
        >
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-ink">
              <span className="inline-grid h-6 w-6 place-items-center rounded-full bg-enji text-xs text-white">
                ④
              </span>
              よくある質問（FAQ）
            </h3>
            <button
              type="button"
              onClick={() => onChangeFaqs([...faqs, { q: "新しい質問", a: "回答をここに入力..." }])}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-enji px-3.5 py-2 text-xs font-bold text-white hover:bg-enji-dark"
            >
              <Plus className="h-3.5 w-3.5" />
              質問を追加
            </button>
          </div>

          <div className="space-y-3">
            {faqs.map((f, idx) => (
              <div key={idx} className="space-y-2.5 rounded-2xl bg-paper p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-enji">Q{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => onChangeFaqs(faqs.filter((_, i) => i !== idx))}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-red-600 hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    削除
                  </button>
                </div>
                <Field guide="④" label="質問">
                  <TextInput
                    value={f.q}
                    onChange={(q) =>
                      onChangeFaqs(faqs.map((x, i) => (i === idx ? { ...x, q } : x)))
                    }
                  />
                </Field>
                <Field label="回答">
                  <TextArea
                    rows={2}
                    value={f.a}
                    onChange={(a) =>
                      onChangeFaqs(faqs.map((x, i) => (i === idx ? { ...x, a } : x)))
                    }
                  />
                </Field>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 右：新歓・FAQ ライブプレビュー */}
      <div className="xl:col-span-5">
        <AdminPreviewPanel
          title="新歓・FAQ ライブプレビュー"
          subtitle="各セクションの実際の表示を切り替えて確認できます"
          previewUrl="chibaunivcrew.vercel.app/recruit"
          modes={[
            { id: "photos", label: "①写真" },
            { id: "points", label: "②魅力" },
            { id: "steps", label: "③流れ" },
            { id: "faqs", label: "④FAQ" },
          ]}
          activeMode={previewSection}
          onChangeMode={setPreviewSection}
          legend={[
            { num: "①", label: "新歓写真3枚" },
            { num: "②", label: "漕艇部の魅力" },
            { num: "③", label: "見学の流れ" },
            { num: "④", label: "よくある質問" },
          ]}
        >
          {(showGuides) => {
            if (previewSection === "photos" && currentPreviewPhoto) {
              return (
                <div className="overflow-hidden rounded-2xl bg-[#fdfbf7] p-3.5 shadow-md ring-1 ring-black/8">
                  <div className="relative overflow-hidden rounded-xl bg-paper">
                    <img
                      src={resolvePreviewSrc(currentPreviewPhoto.image.src, stagedPreviews)}
                      alt=""
                      className="aspect-[4/3] w-full object-cover"
                    />
                    <div className="absolute left-2 top-2">
                      <PreviewPin num="①" label="新歓ビューアー" show={showGuides} />
                    </div>
                  </div>
                  <div className="mt-2.5 flex gap-1.5">
                    {photos.map((p, i) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setActivePhotoIdx(i)}
                        className={cn(
                          "flex-1 cursor-pointer rounded-lg px-2 py-1 text-[11px] font-bold transition",
                          i === activePhotoIdx
                            ? "bg-enji text-white"
                            : "bg-[#ece4d6] text-ink hover:text-enji",
                        )}
                      >
                        {p.title}
                      </button>
                    ))}
                  </div>
                  <p className="mt-2.5 font-serif text-sm font-bold text-ink">
                    {currentPreviewPhoto.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-nezumi-dark">
                    {currentPreviewPhoto.caption}
                  </p>
                </div>
              );
            }
            if (previewSection === "points") {
              return (
                <div className="space-y-2.5">
                  <PreviewPin num="②" label="漕艇部の魅力4カード" show={showGuides} />
                  <div className="grid grid-cols-2 gap-2.5">
                    {points.map((pt, i) => (
                      <div
                        key={i}
                        className="rounded-xl bg-[#fdfbf7] p-3 shadow-xs ring-1 ring-black/8"
                      >
                        <span className="font-display text-2xl font-semibold text-enji">
                          0{i + 1}
                        </span>
                        <p className="mt-1 text-xs font-bold text-ink">{pt.title}</p>
                        <p className="mt-1 text-[11px] leading-relaxed text-nezumi-dark">
                          {pt.text}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            }
            if (previewSection === "steps") {
              return (
                <div className="space-y-2.5">
                  <PreviewPin num="③" label="見学・試乗会の流れ" show={showGuides} />
                  {steps.map((st, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-2.5 rounded-xl bg-[#fdfbf7] p-3 shadow-xs ring-1 ring-black/8"
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-enji font-display text-xs font-bold text-white">
                        {i + 1}
                      </span>
                      <div>
                        <p className="text-xs font-bold text-ink">{st.title}</p>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-nezumi-dark">
                          {st.text}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              );
            }
            return (
              <div className="space-y-2">
                <PreviewPin num="④" label="よくある質問（FAQ）" show={showGuides} />
                {faqs.map((f, i) => (
                  <div
                    key={i}
                    className="rounded-xl bg-[#fdfbf7] p-3 shadow-xs ring-1 ring-black/8"
                  >
                    <p className="flex items-center justify-between gap-2 text-xs font-bold text-ink">
                      <span>
                        <span className="mr-1.5 font-display text-enji">Q.</span>
                        {f.q}
                      </span>
                      <ChevronDown className="h-3.5 w-3.5 shrink-0 text-enji" />
                    </p>
                    <p className="mt-1.5 border-t border-black/5 pt-1.5 text-[11px] leading-relaxed text-nezumi-dark">
                      {f.a}
                    </p>
                  </div>
                ))}
              </div>
            );
          }}
        </AdminPreviewPanel>
      </div>
    </div>
  );
}

/* ============================================================
 * 4. 基本情報・SNS・トップ写真・ご支援 編集（主将自動連動＋プレビュー付き）
 * ============================================================ */
export function SettingsEditor({
  site,
  clubProfile,
  support,
  members = [],
  onJumpToMembers,
  onChangeSite,
  onChangeClubProfile,
  onChangeSupport,
  stagedPreviews,
  onStageImage,
}: {
  site: SiteConfig;
  clubProfile: ClubProfile;
  support: SupportConfig;
  members?: Member[];
  onJumpToMembers?: () => void;
  onChangeSite: (next: SiteConfig) => void;
  onChangeClubProfile: (next: ClubProfile) => void;
  onChangeSupport: (next: SupportConfig) => void;
  stagedPreviews: Record<string, string>;
  onStageImage: (upload: StagedUpload) => void;
}) {
  const heroFileRef = useRef<HTMLInputElement>(null);
  const [previewMode, setPreviewMode] = useState("profile");
  const resolvedCaptain = resolveCaptainName(members, clubProfile.captain);

  const handleAddHeroSlides = async (files: FileList | null) => {
    if (!files) return;
    const added = [];
    for (const file of Array.from(files)) {
      const upload = await prepareImageUpload(file, "hero", "slide");
      onStageImage(upload);
      added.push({ src: upload.publicPath, alt: "トップ画面のスライド写真", position: "center 40%" });
    }
    onChangeSite({
      ...site,
      hero: { ...site.hero, slides: [...site.hero.slides, ...added] },
    });
    if (heroFileRef.current) heroFileRef.current.value = "";
  };

  const moveSlide = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= site.hero.slides.length) return;
    const copy = [...site.hero.slides];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    onChangeSite({ ...site, hero: { ...site.hero, slides: copy } });
  };

  return (
    <div className="grid items-start gap-6 xl:grid-cols-12">
      {/* 左：設定フォーム */}
      <div className="space-y-6 xl:col-span-7">
        {/* 部プロフィール */}
        <section
          onClick={() => setPreviewMode("profile")}
          className="space-y-4 rounded-3xl border border-black/8 bg-[#fdfbf7] p-5 shadow-[0_8px_24px_-18px_rgba(20,33,61,0.18)] sm:p-6"
        >
          <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-ink">
            <span className="inline-grid h-6 w-6 place-items-center rounded-full bg-enji text-xs text-white">
              ①
            </span>
            部の基本情報（CLUB PROFILE）
          </h3>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field guide="①" label="部員数（部紹介等に表示）">
              <TextInput
                type="number"
                value={clubProfile.members}
                onChange={(v) => onChangeClubProfile({ ...clubProfile, members: Number(v) || 0 })}
              />
            </Field>
            <div>
              <span className="flex items-center gap-1.5 text-xs font-bold text-ink">
                <span className="inline-grid h-5 min-w-5 place-items-center rounded-full bg-enji px-1 text-[10px] text-white">
                  ①
                </span>
                主将名（自動連動）
              </span>
              <div className="mt-1.5 rounded-xl border border-enji/25 bg-enji-light/45 px-3 py-2">
                <p className="flex items-center gap-1.5 text-sm font-bold text-ink">
                  <Link2 className="h-3.5 w-3.5 shrink-0 text-enji" aria-hidden />
                  {resolvedCaptain}
                </p>
                <p className="mt-0.5 text-[10px] text-nezumi-dark">
                  部員紹介の「主将」から自動反映
                </p>
                {onJumpToMembers && (
                  <button
                    type="button"
                    onClick={onJumpToMembers}
                    className="mt-1 inline-flex cursor-pointer items-center gap-1 text-[10.5px] font-bold text-enji hover:underline"
                  >
                    部員紹介で主将を変更
                    <ArrowRight className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>
            <Field guide="①" label="練習日">
              <TextInput
                value={clubProfile.practiceDays}
                onChange={(practiceDays) => onChangeClubProfile({ ...clubProfile, practiceDays })}
              />
            </Field>
          </div>
          <Field guide="①" label="最大の目標">
            <TextInput
              value={clubProfile.goal}
              onChange={(goal) => onChangeClubProfile({ ...clubProfile, goal })}
            />
          </Field>
          <Field guide="①" label="部紹介の文章（空行で段落区切り）">
            <TextArea
              rows={5}
              value={clubProfile.intro.join("\n\n")}
              onChange={(val) =>
                onChangeClubProfile({
                  ...clubProfile,
                  intro: val.split(/\n{2,}/).map((s) => s.trim()).filter(Boolean),
                })
              }
            />
          </Field>
        </section>

        {/* SNS・連絡先 */}
        <section
          onClick={() => setPreviewMode("sns")}
          className="space-y-4 rounded-3xl border border-black/8 bg-[#fdfbf7] p-5 shadow-[0_8px_24px_-18px_rgba(20,33,61,0.18)] sm:p-6"
        >
          <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-ink">
            <span className="inline-grid h-6 w-6 place-items-center rounded-full bg-enji text-xs text-white">
              ②
            </span>
            公式SNS・メールアドレス（全ページに一括反映）
          </h3>
          <Field guide="②" label="公式メールアドレス">
            <TextInput
              value={site.email}
              onChange={(email) => onChangeSite({ ...site, email })}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-3 rounded-2xl bg-paper p-4">
              <p className="text-xs font-bold text-enji">公式Instagram（本アカウント）</p>
              <Field guide="②" label="アカウント名">
                <TextInput
                  value={site.instagram.main.handle}
                  onChange={(handle) =>
                    onChangeSite({
                      ...site,
                      instagram: {
                        ...site.instagram,
                        main: { ...site.instagram.main, handle },
                      },
                    })
                  }
                />
              </Field>
              <Field label="URL">
                <TextInput
                  value={site.instagram.main.url}
                  onChange={(url) =>
                    onChangeSite({
                      ...site,
                      instagram: {
                        ...site.instagram,
                        main: { ...site.instagram.main, url },
                      },
                    })
                  }
                />
              </Field>
            </div>
            <div className="space-y-3 rounded-2xl bg-paper p-4">
              <p className="text-xs font-bold text-enji">新歓用Instagram（毎年の切替はここ！）</p>
              <Field guide="②" label="アカウント名">
                <TextInput
                  value={site.instagram.shinkan.handle}
                  onChange={(handle) =>
                    onChangeSite({
                      ...site,
                      instagram: {
                        ...site.instagram,
                        shinkan: { ...site.instagram.shinkan, handle },
                      },
                    })
                  }
                />
              </Field>
              <Field label="URL">
                <TextInput
                  value={site.instagram.shinkan.url}
                  onChange={(url) =>
                    onChangeSite({
                      ...site,
                      instagram: {
                        ...site.instagram,
                        shinkan: { ...site.instagram.shinkan, url },
                      },
                    })
                  }
                />
              </Field>
            </div>
          </div>
        </section>

        {/* トップ画面スライドショー */}
        <section
          onClick={() => setPreviewMode("hero")}
          className="space-y-4 rounded-3xl border border-black/8 bg-[#fdfbf7] p-5 shadow-[0_8px_24px_-18px_rgba(20,33,61,0.18)] sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-ink">
                <span className="inline-grid h-6 w-6 place-items-center rounded-full bg-enji text-xs text-white">
                  ③
                </span>
                トップ画面の背景スライドショー
              </h3>
              <p className="text-xs text-nezumi">
                キャッチコピーと、トップページで切替表示される写真一覧を編集できます。
              </p>
            </div>
            <input
              ref={heroFileRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => void handleAddHeroSlides(e.target.files)}
            />
            <button
              type="button"
              onClick={() => heroFileRef.current?.click()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-enji px-3.5 py-2 text-xs font-bold text-white hover:bg-enji-dark"
            >
              <Upload className="h-3.5 w-3.5" />
              スライド写真を追加
            </button>
          </div>

          <Field guide="③" label="トップ画面の大きなキャッチコピー">
            <TextInput
              value={site.hero.catchcopy.join(" / ")}
              onChange={(v) =>
                onChangeSite({
                  ...site,
                  hero: {
                    ...site.hero,
                    catchcopy: v
                      .split("/")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  },
                })
              }
            />
          </Field>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {site.hero.slides.map((s, idx) => (
              <div
                key={`${s.src}-${idx}`}
                className="overflow-hidden rounded-2xl border border-black/10 bg-paper"
              >
                <div className="aspect-video w-full overflow-hidden">
                  <img
                    src={resolvePreviewSrc(s.src, stagedPreviews)}
                    alt={s.alt}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex items-center justify-between bg-white p-2">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveSlide(idx, -1)}
                      disabled={idx === 0}
                      className="grid h-7 w-7 cursor-pointer place-items-center rounded-lg bg-paper text-nezumi-dark hover:text-enji disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSlide(idx, 1)}
                      disabled={idx === site.hero.slides.length - 1}
                      className="grid h-7 w-7 cursor-pointer place-items-center rounded-lg bg-paper text-nezumi-dark hover:text-enji disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeSite({
                        ...site,
                        hero: {
                          ...site.hero,
                          slides: site.hero.slides.filter((_, i) => i !== idx),
                        },
                      })
                    }
                    disabled={site.hero.slides.length <= 1}
                    className="grid h-7 w-7 cursor-pointer place-items-center rounded-lg text-red-500 hover:bg-red-50 disabled:opacity-30"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ご支援セクション（Giving Campaign & 千葉大学基金） */}
        <section
          onClick={() => setPreviewMode("support")}
          className="space-y-4 rounded-3xl border border-black/8 bg-[#fdfbf7] p-5 shadow-[0_8px_24px_-18px_rgba(20,33,61,0.18)] sm:p-6"
        >
          <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-ink">
            <span className="inline-grid h-6 w-6 place-items-center rounded-full bg-enji text-xs text-white">
              ④
            </span>
            応援・ご支援セクション（Giving Campaign・千葉大学基金）
          </h3>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-3 rounded-2xl bg-paper p-4">
              <p className="text-xs font-bold text-enji">Giving Campaign（左カード）</p>
              <Field guide="④" label="タイトル">
                <TextInput
                  value={support.giving.title}
                  onChange={(title) =>
                    onChangeSupport({ ...support, giving: { ...support.giving, title } })
                  }
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="応援投票数">
                  <TextInput
                    type="number"
                    value={support.giving.votes}
                    onChange={(v) =>
                      onChangeSupport({
                        ...support,
                        giving: { ...support.giving, votes: Number(v) || 0 },
                      })
                    }
                  />
                </Field>
                <Field label="順位">
                  <TextInput
                    value={support.giving.rank}
                    onChange={(rank) =>
                      onChangeSupport({ ...support, giving: { ...support.giving, rank } })
                    }
                  />
                </Field>
              </div>
              <Field label="説明文">
                <TextArea
                  rows={3}
                  value={support.giving.text}
                  onChange={(text) =>
                    onChangeSupport({ ...support, giving: { ...support.giving, text } })
                  }
                />
              </Field>
            </div>

            <div className="space-y-3 rounded-2xl bg-paper p-4">
              <p className="text-xs font-bold text-enji">千葉大学基金からのご寄付（右カード）</p>
              <Field guide="④" label="タイトル">
                <TextInput
                  value={support.eight.title}
                  onChange={(title) =>
                    onChangeSupport({ ...support, eight: { ...support.eight, title } })
                  }
                />
              </Field>
              <Field label="説明文">
                <TextArea
                  rows={3}
                  value={support.eight.text}
                  onChange={(text) =>
                    onChangeSupport({ ...support, eight: { ...support.eight, text } })
                  }
                />
              </Field>
              <Field label="ボタンの文字">
                <TextInput
                  value={support.eight.links[0]?.label ?? "千葉大学基金から寄付する"}
                  onChange={(label) =>
                    onChangeSupport({
                      ...support,
                      eight: {
                        ...support.eight,
                        links: [
                          {
                            label,
                            href:
                              support.eight.links[0]?.href ?? "https://kikin.chiba-u.ac.jp/262/260",
                          },
                        ],
                      },
                    })
                  }
                />
              </Field>
              <Field label="寄付ページのリンクURL">
                <TextInput
                  value={support.eight.links[0]?.href ?? ""}
                  onChange={(href) =>
                    onChangeSupport({
                      ...support,
                      eight: {
                        ...support.eight,
                        links: [
                          {
                            label: support.eight.links[0]?.label ?? "千葉大学基金から寄付する",
                            href,
                          },
                        ],
                      },
                    })
                  }
                />
              </Field>
            </div>
          </div>
        </section>
      </div>

      {/* 右：基本情報・SNS・ヒーロー・ご支援 ライブプレビュー */}
      <div className="xl:col-span-5">
        <AdminPreviewPanel
          title="基本情報・SNS ライブプレビュー"
          subtitle="各ブロックの本番表示をリアルタイムで確認できます"
          previewUrl="chibaunivcrew.vercel.app/about"
          modes={[
            { id: "profile", label: "①基本情報" },
            { id: "sns", label: "②SNS" },
            { id: "hero", label: "③トップ" },
            { id: "support", label: "④ご支援" },
          ]}
          activeMode={previewMode}
          onChangeMode={setPreviewMode}
          legend={[
            { num: "①", label: "CLUB PROFILE(主将連動)" },
            { num: "②", label: "公式SNS・メール" },
            { num: "③", label: "トップ画面" },
            { num: "④", label: "Giving & 千葉大基金" },
          ]}
        >
          {(showGuides) => {
            if (previewMode === "profile") {
              return (
                <div className="rounded-2xl bg-[#fdfbf7] p-4 shadow-md ring-1 ring-black/8">
                  <div className="flex items-center justify-between">
                    <p className="font-display text-xs tracking-[0.25em] text-enji">CLUB PROFILE</p>
                    <PreviewPin num="①" label="部プロフィール" show={showGuides} />
                  </div>
                  <dl className="mt-3 divide-y divide-black/6 text-xs">
                    <div className="flex justify-between gap-2 py-2">
                      <dt className="font-bold text-nezumi-dark">部員数</dt>
                      <dd className="font-bold text-ink">{clubProfile.members}名</dd>
                    </div>
                    <div className="flex justify-between gap-2 py-2">
                      <dt className="font-bold text-nezumi-dark">主将（自動連動）</dt>
                      <dd className="font-bold text-enji">{resolvedCaptain}</dd>
                    </div>
                    <div className="flex justify-between gap-2 py-2">
                      <dt className="font-bold text-nezumi-dark">練習日</dt>
                      <dd className="text-right text-ink">{clubProfile.practiceDays}</dd>
                    </div>
                    <div className="flex justify-between gap-2 py-2">
                      <dt className="font-bold text-nezumi-dark">目標</dt>
                      <dd className="text-right text-ink">{clubProfile.goal}</dd>
                    </div>
                  </dl>
                  <div className="mt-3 border-t border-black/8 pt-3 text-[11px] leading-relaxed text-ink/85">
                    {clubProfile.intro[0]}
                  </div>
                </div>
              );
            }
            if (previewMode === "sns") {
              return (
                <div className="space-y-2.5">
                  <PreviewPin num="②" label="SNS・メール表示" show={showGuides} />
                  <div className="rounded-2xl bg-[#fdfbf7] p-4 shadow-xs ring-1 ring-black/8">
                    <p className="text-[10px] text-nezumi">公式アカウント</p>
                    <p className="font-display text-base font-bold text-ink">
                      {site.instagram.main.handle}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-gradient-to-br from-enji to-[#4a0f1a] p-4 text-white shadow-xs">
                    <p className="text-[10px] text-white/75">新歓アカウント</p>
                    <p className="font-display text-base font-bold">
                      {site.instagram.shinkan.handle}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 rounded-2xl bg-[#fdfbf7] p-3.5 text-xs font-bold text-ink ring-1 ring-black/8">
                    <Mail className="h-4 w-4 text-enji" />
                    {site.email}
                  </div>
                </div>
              );
            }
            if (previewMode === "hero") {
              const slideSrc = resolvePreviewSrc(site.hero.slides[0]?.src, stagedPreviews);
              return (
                <div className="relative overflow-hidden rounded-2xl bg-ink p-5 text-white shadow-md">
                  {slideSrc && (
                    <img
                      src={slideSrc}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover opacity-60"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                  <div className="relative z-10 pt-16">
                    <div className="mb-1">
                      <PreviewPin num="③" label="トップ画面" show={showGuides} />
                    </div>
                    <p className="font-display text-[9px] tracking-[0.28em] text-white/85">
                      OVER A CENTURY OF ROWING
                    </p>
                    <p className="mt-1 font-serif text-2xl font-extrabold tracking-widest">
                      {site.hero.catchcopy.join(" ")}
                    </p>
                    <p className="mt-1 font-display text-[10px] text-white/85">{site.hero.sub}</p>
                  </div>
                </div>
              );
            }
            return (
              <div className="space-y-3">
                <PreviewPin num="④" label="応援・ご支援カード" show={showGuides} />
                <div className="rounded-2xl bg-gradient-to-br from-enji to-[#4a0f1a] p-4 text-white shadow-sm">
                  <p className="flex items-center gap-1 font-display text-[10px] tracking-[0.2em] text-white/75">
                    <HandHeart className="h-3.5 w-3.5" />
                    THANK YOU
                  </p>
                  <p className="mt-1 font-serif text-sm font-bold">{support.giving.title}</p>
                  <p className="mt-2 font-display text-2xl font-bold">
                    {support.giving.votes.toLocaleString()}票 / {support.giving.rank}
                  </p>
                  <p className="mt-2 text-[11px] leading-relaxed text-white/85">
                    {support.giving.text}
                  </p>
                </div>

                <div className="overflow-hidden rounded-2xl bg-[#fdfbf7] shadow-sm ring-1 ring-black/8">
                  <img
                    src={resolvePreviewSrc(
                      support.image.src ?? "/images/events/ichikawa-cup/09.jpg",
                      stagedPreviews,
                    )}
                    alt=""
                    className="aspect-[16/9] w-full object-cover"
                  />
                  <div className="p-4">
                    <p className="flex items-center gap-1 font-display text-[10px] tracking-[0.22em] text-enji">
                      <Landmark className="h-3.5 w-3.5" />
                      CHIBA UNIVERSITY FUND
                    </p>
                    <p className="mt-1 font-serif text-sm font-bold text-ink">
                      {support.eight.title}
                    </p>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-nezumi-dark">
                      {support.eight.text}
                    </p>
                    <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-enji px-3 py-1.5 text-[10.5px] font-bold text-white">
                      {support.eight.links[0]?.label ?? "千葉大学基金から寄付する"}
                      <ExternalLink className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              </div>
            );
          }}
        </AdminPreviewPanel>
      </div>
    </div>
  );
}
