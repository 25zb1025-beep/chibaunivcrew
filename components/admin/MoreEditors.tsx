"use client";

import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Star, Trash2, Upload } from "lucide-react";
import type {
  ClubProfile,
  FAQ,
  HistoryChapter,
  HistoryChapterId,
  HistoryItem,
  RecruitPhoto,
  ScheduleItem,
  SiteConfig,
  SupportConfig,
} from "@/lib/data";
import { cn } from "@/lib/utils";
import { Field, PhotoUploader, SelectInput, TextArea, TextInput } from "./AdminPrimitives";
import { prepareImageUpload, resolvePreviewSrc, type StagedUpload } from "./imageUpload";

/* ============================================================
 * 1. 年間スケジュール編集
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

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-2 lg:col-span-4">
        {items.map((ev, idx) => (
          <button
            key={`${ev.month}-${ev.title}-${idx}`}
            type="button"
            onClick={() => setSelectedIdx(idx)}
            className={cn(
              "flex w-full cursor-pointer items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-left transition",
              idx === selectedIdx
                ? "border-enji bg-enji-light/40 shadow-xs"
                : "border-black/8 bg-white hover:border-enji/30",
            )}
          >
            <div className="min-w-0">
              <span className="text-[11px] font-bold text-enji">{ev.month}</span>
              <p className="truncate text-sm font-bold text-ink">{ev.title}</p>
            </div>
            <span className="shrink-0 rounded-full bg-paper px-2.5 py-0.5 text-[11px] font-bold text-nezumi-dark">
              {ev.photos?.length ?? 0}枚
            </span>
          </button>
        ))}
      </div>

      <div className="lg:col-span-8">
        {current && (
          <div className="space-y-5 rounded-3xl border border-black/8 bg-white p-5 shadow-xs sm:p-7">
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="時期">
                <TextInput
                  value={current.month}
                  onChange={(month) => updateCurrent({ month })}
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label="イベント名">
                  <TextInput
                    value={current.title}
                    onChange={(title) => updateCurrent({ title })}
                  />
                </Field>
              </div>
            </div>

            <Field label="一覧カードに表示する短い説明">
              <TextArea
                rows={2}
                value={current.description}
                onChange={(description) => updateCurrent({ description })}
              />
            </Field>

            <div className="space-y-3">
              <p className="text-xs font-bold text-ink">クリック時に表示される詳しい説明</p>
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
                  <p className="text-sm font-bold text-ink">
                    イベント写真（1枚目がカードの表紙になります）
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
                          表紙にする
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
    </div>
  );
}

/* ============================================================
 * 2. 部の歴史（年表）編集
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

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-2.5 lg:col-span-4">
        <button
          type="button"
          onClick={addHistory}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-enji px-4 py-3 text-sm font-bold text-white shadow-xs hover:bg-enji-dark"
        >
          <Plus className="h-4 w-4" />
          新しい年を追加
        </button>

        <div className="max-h-[70vh] space-y-1.5 overflow-y-auto pr-1">
          {items.map((h, idx) => (
            <button
              key={`${h.year}-${idx}`}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={cn(
                "flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition",
                idx === selectedIdx
                  ? "border-enji bg-enji-light/40"
                  : "border-black/8 bg-white hover:border-enji/30",
              )}
            >
              <div className="min-w-0">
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
                <p className="truncate text-xs font-bold text-ink">{h.title}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="lg:col-span-8">
        {current && (
          <div className="space-y-5 rounded-3xl border border-black/8 bg-white p-5 shadow-xs sm:p-7">
            <div className="flex items-center justify-between border-b border-black/5 pb-4">
              <p className="font-serif text-lg font-bold text-ink">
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
              <Field label="西暦（並び替え用）" required>
                <TextInput
                  type="number"
                  value={current.year}
                  onChange={(v) => updateCurrent({ year: Number(v) || new Date().getFullYear() })}
                />
              </Field>
              <Field label="表示年（任意）" hint="例：1969–70">
                <TextInput
                  value={current.yearLabel ?? ""}
                  onChange={(v) => updateCurrent({ yearLabel: v || undefined })}
                />
              </Field>
              <Field label="章（時代）">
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
              大きな節目として最初から大きく展開表示する（OFFにするとクリックで開く表示になります）
            </label>

            <Field label="見出し（タイトル）" required>
              <TextInput
                value={current.title}
                onChange={(title) => updateCurrent({ title })}
              />
            </Field>

            <Field label="説明文" required>
              <TextArea
                rows={3}
                value={current.description}
                onChange={(description) => updateCurrent({ description })}
              />
            </Field>

            <Field label="詳しいエピソード（任意・開閉ボタンで表示）">
              <TextArea
                rows={3}
                value={current.details ?? ""}
                onChange={(details) => updateCurrent({ details: details || undefined })}
              />
            </Field>

            {!current.images && (
              <div className="space-y-3 border-t border-black/8 pt-4">
                <Field label="歴史写真（任意）">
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
                  <Field label="写真のキャプション（説明）">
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
    </div>
  );
}

/* ============================================================
 * 3. 新歓・入部（/recruit）＆ FAQ 編集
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
  return (
    <div className="space-y-8">
      {/* 新歓写真3枚 */}
      <section className="space-y-4 rounded-3xl border border-black/8 bg-white p-5 shadow-xs sm:p-7">
        <h3 className="font-serif text-lg font-bold text-ink">新歓ページの写真3枚（切替ビューアー）</h3>
        <div className="grid gap-5 md:grid-cols-3">
          {photos.map((p, idx) => (
            <div key={p.id} className="space-y-3 rounded-2xl bg-paper p-4">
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
              <Field label="タイトル">
                <TextInput
                  value={p.title}
                  onChange={(title) =>
                    onChangePhotos(photos.map((x, i) => (i === idx ? { ...x, title } : x)))
                  }
                />
              </Field>
              <Field label="説明文">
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
      <section className="space-y-4 rounded-3xl border border-black/8 bg-white p-5 shadow-xs sm:p-7">
        <h3 className="font-serif text-lg font-bold text-ink">漕艇部の魅力（4つのカード）</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {points.map((pt, idx) => (
            <div key={idx} className="space-y-3 rounded-2xl bg-paper p-4">
              <span className="font-display text-lg font-bold text-enji">0{idx + 1}</span>
              <Field label="見出し">
                <TextInput
                  value={pt.title}
                  onChange={(title) =>
                    onChangePoints(points.map((x, i) => (i === idx ? { ...x, title } : x)))
                  }
                />
              </Field>
              <Field label="本文">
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
      <section className="space-y-4 rounded-3xl border border-black/8 bg-white p-5 shadow-xs sm:p-7">
        <h3 className="font-serif text-lg font-bold text-ink">見学・試乗会の流れ</h3>
        <div className="space-y-3">
          {steps.map((st, idx) => (
            <div key={idx} className="grid gap-3 rounded-2xl bg-paper p-4 sm:grid-cols-12">
              <div className="sm:col-span-4">
                <Field label={`ステップ 0${idx + 1}`}>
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
      <section className="space-y-4 rounded-3xl border border-black/8 bg-white p-5 shadow-xs sm:p-7">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-lg font-bold text-ink">よくある質問（FAQ）</h3>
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
              <Field label="質問">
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
  );
}

/* ============================================================
 * 4. 基本情報・SNS・トップ写真・ご支援 編集
 * ============================================================ */
export function SettingsEditor({
  site,
  clubProfile,
  support,
  onChangeSite,
  onChangeClubProfile,
  onChangeSupport,
  stagedPreviews,
  onStageImage,
}: {
  site: SiteConfig;
  clubProfile: ClubProfile;
  support: SupportConfig;
  onChangeSite: (next: SiteConfig) => void;
  onChangeClubProfile: (next: ClubProfile) => void;
  onChangeSupport: (next: SupportConfig) => void;
  stagedPreviews: Record<string, string>;
  onStageImage: (upload: StagedUpload) => void;
}) {
  const heroFileRef = useRef<HTMLInputElement>(null);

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
    <div className="space-y-8">
      {/* 部プロフィール */}
      <section className="space-y-4 rounded-3xl border border-black/8 bg-white p-5 shadow-xs sm:p-7">
        <h3 className="font-serif text-lg font-bold text-ink">部の基本情報</h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="部員数（トップ・部紹介に表示）">
            <TextInput
              type="number"
              value={clubProfile.members}
              onChange={(v) => onChangeClubProfile({ ...clubProfile, members: Number(v) || 0 })}
            />
          </Field>
          <Field label="主将名">
            <TextInput
              value={clubProfile.captain}
              onChange={(captain) => onChangeClubProfile({ ...clubProfile, captain })}
            />
          </Field>
          <Field label="練習日">
            <TextInput
              value={clubProfile.practiceDays}
              onChange={(practiceDays) => onChangeClubProfile({ ...clubProfile, practiceDays })}
            />
          </Field>
        </div>
        <Field label="最大の目標">
          <TextInput
            value={clubProfile.goal}
            onChange={(goal) => onChangeClubProfile({ ...clubProfile, goal })}
          />
        </Field>
        <Field label="部紹介の文章（空行で段落区切り）">
          <TextArea
            rows={6}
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
      <section className="space-y-4 rounded-3xl border border-black/8 bg-white p-5 shadow-xs sm:p-7">
        <h3 className="font-serif text-lg font-bold text-ink">公式SNS・メールアドレス（全ページに一括反映）</h3>
        <Field label="公式メールアドレス">
          <TextInput
            value={site.email}
            onChange={(email) => onChangeSite({ ...site, email })}
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-3 rounded-2xl bg-paper p-4">
            <p className="text-xs font-bold text-enji">公式Instagram（本アカウント）</p>
            <Field label="アカウント名">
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
            <Field label="アカウント名">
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
      <section className="space-y-4 rounded-3xl border border-black/8 bg-white p-5 shadow-xs sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif text-lg font-bold text-ink">トップ画面の背景スライドショー</h3>
            <p className="text-xs text-nezumi">
              キャッチコピーと、トップページでフェード切替される写真一覧を編集できます。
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

        <Field label="トップ画面の大きなキャッチコピー">
          <TextInput
            value={site.hero.catchcopy.join(" / ")}
            onChange={(v) =>
              onChangeSite({
                ...site,
                hero: { ...site.hero, catchcopy: v.split("/").map((s) => s.trim()).filter(Boolean) },
              })
            }
          />
        </Field>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {site.hero.slides.map((s, idx) => (
            <div key={`${s.src}-${idx}`} className="overflow-hidden rounded-2xl border border-black/10 bg-paper">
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

      {/* ご支援セクション */}
      <section className="space-y-4 rounded-3xl border border-black/8 bg-white p-5 shadow-xs sm:p-7">
        <h3 className="font-serif text-lg font-bold text-ink">応援・ご支援セクション</h3>
        <div className="grid gap-5 md:grid-cols-2">
          <div className="space-y-3 rounded-2xl bg-paper p-4">
            <p className="text-xs font-bold text-enji">Giving Campaign</p>
            <Field label="タイトル">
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
            <p className="text-xs font-bold text-enji">単独エイト復活プロジェクト</p>
            <Field label="タイトル">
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
            <Field label="詳細ページのリンクURL">
              <TextInput
                value={support.eight.links[0]?.href ?? ""}
                onChange={(href) =>
                  onChangeSupport({
                    ...support,
                    eight: {
                      ...support.eight,
                      links: [{ label: support.eight.links[0]?.label ?? "プロジェクト詳細ページ", href }],
                    },
                  })
                }
              />
            </Field>
          </div>
        </div>
      </section>
    </div>
  );
}
