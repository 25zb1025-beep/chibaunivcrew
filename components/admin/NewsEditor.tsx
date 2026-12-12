"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { NewsArticle, NewsBlock, NewsCategory } from "@/lib/data";
import { cn } from "@/lib/utils";
import { Field, PhotoUploader, SelectInput, TextArea, TextInput } from "./AdminPrimitives";
import { resolvePreviewSrc, type StagedUpload } from "./imageUpload";

const categories: NewsCategory[] = ["大会", "新歓", "活動報告", "ご支援"];

export default function NewsEditor({
  items,
  onChange,
  stagedPreviews,
  onStageImage,
}: {
  items: NewsArticle[];
  onChange: (next: NewsArticle[]) => void;
  stagedPreviews: Record<string, string>;
  onStageImage: (upload: StagedUpload) => void;
}) {
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const current = items[selectedIdx] ?? null;

  const updateCurrent = (patch: Partial<NewsArticle>) => {
    if (selectedIdx < 0 || selectedIdx >= items.length) return;
    onChange(items.map((item, i) => (i === selectedIdx ? { ...item, ...patch } : item)));
  };

  const addArticle = () => {
    const today = new Date().toISOString().slice(0, 10);
    const id = `news-${today}-${Date.now().toString(36).slice(-4)}`;
    const fresh: NewsArticle = {
      id,
      title: "新しいお知らせ",
      date: today,
      category: "活動報告",
      excerpt: "一覧に表示される要約文をここに記入してください。",
      image: {
        src: "/images/events/intercollege/01.jpg",
        alt: "お知らせのアイキャッチ写真",
      },
      body: [{ type: "p", text: "ここに本文を入力してください。" }],
    };
    onChange([fresh, ...items]);
    setSelectedIdx(0);
  };

  const deleteCurrent = () => {
    if (!current) return;
    if (!window.confirm(`「${current.title}」を削除してもよろしいですか？`)) return;
    const next = items.filter((_, i) => i !== selectedIdx);
    onChange(next);
    setSelectedIdx(Math.max(0, Math.min(selectedIdx, next.length - 1)));
  };

  const updateBlock = (bIdx: number, nextBlock: NewsBlock) => {
    if (!current) return;
    updateCurrent({ body: current.body.map((b, i) => (i === bIdx ? nextBlock : b)) });
  };

  const moveBlock = (bIdx: number, dir: -1 | 1) => {
    if (!current) return;
    const target = bIdx + dir;
    if (target < 0 || target >= current.body.length) return;
    const copy = [...current.body];
    [copy[bIdx], copy[target]] = [copy[target], copy[bIdx]];
    updateCurrent({ body: copy });
  };

  const removeBlock = (bIdx: number) => {
    if (!current) return;
    updateCurrent({ body: current.body.filter((_, i) => i !== bIdx) });
  };

  const addBlock = (type: NewsBlock["type"]) => {
    if (!current) return;
    let block: NewsBlock;
    if (type === "p") block = { type: "p", text: "" };
    else if (type === "h2") block = { type: "h2", text: "見出し" };
    else if (type === "ul") block = { type: "ul", items: ["項目1", "項目2"] };
    else if (type === "table")
      block = { type: "table", head: ["種目", "クルー", "結果"], rows: [["男子シングルスカル", "氏名", "1着"]] };
    else block = { type: "link", label: "詳しく見る", href: "https://" };
    updateCurrent({ body: [...current.body, block] });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* 左：記事一覧 */}
      <div className="space-y-3 lg:col-span-4">
        <button
          type="button"
          onClick={addArticle}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-enji px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-enji-dark"
        >
          <Plus className="h-4 w-4" aria-hidden />
          新しいお知らせを書く
        </button>

        <div className="space-y-2">
          {items.map((article, idx) => {
            const thumb = resolvePreviewSrc(article.image.src, stagedPreviews);
            const active = idx === selectedIdx;
            return (
              <button
                key={article.id + idx}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={cn(
                  "flex w-full cursor-pointer items-center gap-3 rounded-2xl border p-3 text-left transition",
                  active
                    ? "border-enji bg-enji-light/40 shadow-xs"
                    : "border-black/8 bg-white hover:border-enji/30",
                )}
              >
                <div className="h-14 w-16 shrink-0 overflow-hidden rounded-xl bg-paper">
                  {thumb && <img src={thumb} alt="" className="h-full w-full object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[10px]">
                    <span className="rounded bg-enji/10 px-1.5 py-0.5 font-bold text-enji">
                      {article.category}
                    </span>
                    <span className="text-nezumi">{article.date}</span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs font-bold text-ink">{article.title}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 右：記事エディター */}
      <div className="lg:col-span-8">
        {current ? (
          <div className="space-y-6 rounded-3xl border border-black/8 bg-white p-5 shadow-xs sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/5 pb-4">
              <div>
                <p className="text-xs font-bold text-enji">お知らせ記事を編集</p>
                <p className="text-[11px] text-nezumi">URL: /news/{current.id}</p>
              </div>
              <button
                type="button"
                onClick={deleteCurrent}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-red-200 px-3 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden />
                この記事を削除
              </button>
            </div>

            <Field label="記事タイトル" required>
              <TextInput
                value={current.title}
                onChange={(title) => updateCurrent({ title })}
                placeholder="例：第54回インカレ結果報告"
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="公開日" required>
                <TextInput
                  type="date"
                  value={current.date}
                  onChange={(date) => updateCurrent({ date })}
                />
              </Field>
              <Field label="カテゴリ" required>
                <SelectInput
                  value={current.category}
                  onChange={(category) => updateCurrent({ category: category as NewsCategory })}
                  options={categories.map((c) => ({ value: c, label: c }))}
                />
              </Field>
              <Field label="URL用のID（英数字）" hint="通常はそのままでOK">
                <TextInput
                  value={current.id}
                  onChange={(id) =>
                    updateCurrent({ id: id.replace(/[^a-zA-Z0-9-_]/g, "") })
                  }
                />
              </Field>
            </div>

            <Field label="一覧に表示する短い説明（1〜2行）">
              <TextArea
                rows={2}
                value={current.excerpt}
                onChange={(excerpt) => updateCurrent({ excerpt })}
              />
            </Field>

            <Field label="アイキャッチ写真">
              <PhotoUploader
                src={current.image.src}
                stagedPreviews={stagedPreviews}
                folder="news"
                prefix={current.id}
                onUploaded={(upload) => {
                  onStageImage(upload);
                  updateCurrent({
                    image: { ...current.image, src: upload.publicPath, alt: current.title },
                  });
                }}
              />
            </Field>

            {/* 本文ブロック */}
            <div className="space-y-4 border-t border-black/8 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold text-ink">本文ブロック（上から順に表示）</p>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { type: "p" as const, label: "＋ 段落" },
                    { type: "h2" as const, label: "＋ 小見出し" },
                    { type: "ul" as const, label: "＋ 箇条書き" },
                    { type: "table" as const, label: "＋ 結果表" },
                    { type: "link" as const, label: "＋ リンクボタン" },
                  ].map((btn) => (
                    <button
                      key={btn.type}
                      type="button"
                      onClick={() => addBlock(btn.type)}
                      className="cursor-pointer rounded-lg border border-enji/30 bg-enji-light/40 px-2.5 py-1 text-xs font-bold text-enji transition hover:bg-enji hover:text-white"
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                {current.body.map((block, bIdx) => (
                  <div
                    key={bIdx}
                    className="rounded-2xl border border-black/8 bg-paper/70 p-4"
                  >
                    <div className="mb-2.5 flex items-center justify-between gap-2">
                      <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-bold text-nezumi-dark ring-1 ring-black/8">
                        {block.type === "p" && "段落（文章）"}
                        {block.type === "h2" && "小見出し"}
                        {block.type === "ul" && "箇条書き（1行につき1項目）"}
                        {block.type === "table" && "表（結果一覧など）"}
                        {block.type === "link" && "外部リンクボタン"}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveBlock(bIdx, -1)}
                          disabled={bIdx === 0}
                          aria-label="上へ移動"
                          className="grid h-7 w-7 cursor-pointer place-items-center rounded-lg bg-white text-nezumi-dark ring-1 ring-black/10 hover:text-enji disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveBlock(bIdx, 1)}
                          disabled={bIdx === current.body.length - 1}
                          aria-label="下へ移動"
                          className="grid h-7 w-7 cursor-pointer place-items-center rounded-lg bg-white text-nezumi-dark ring-1 ring-black/10 hover:text-enji disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeBlock(bIdx)}
                          aria-label="ブロック削除"
                          className="grid h-7 w-7 cursor-pointer place-items-center rounded-lg bg-white text-red-500 ring-1 ring-black/10 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {block.type === "p" && (
                      <TextArea
                        rows={3}
                        value={block.text}
                        onChange={(text) => updateBlock(bIdx, { type: "p", text })}
                        placeholder="本文を入力..."
                      />
                    )}

                    {block.type === "h2" && (
                      <TextInput
                        value={block.text}
                        onChange={(text) => updateBlock(bIdx, { type: "h2", text })}
                        placeholder="見出しを入力..."
                      />
                    )}

                    {block.type === "ul" && (
                      <TextArea
                        rows={4}
                        value={block.items.join("\n")}
                        onChange={(val) =>
                          updateBlock(bIdx, {
                            type: "ul",
                            items: val.split("\n"),
                          })
                        }
                        placeholder="1行ごとに箇条書き項目を入力..."
                      />
                    )}

                    {block.type === "link" && (
                      <div className="grid gap-3 sm:grid-cols-2">
                        <TextInput
                          value={block.label}
                          onChange={(label) => updateBlock(bIdx, { ...block, label })}
                          placeholder="ボタンの文字（例：Instagramを見る）"
                        />
                        <TextInput
                          value={block.href}
                          onChange={(href) => updateBlock(bIdx, { ...block, href })}
                          placeholder="https://..."
                        />
                      </div>
                    )}

                    {block.type === "table" && (
                      <div className="space-y-2.5">
                        <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${block.head.length}, minmax(0, 1fr))` }}>
                          {block.head.map((h, cIdx) => (
                            <TextInput
                              key={cIdx}
                              value={h}
                              onChange={(val) => {
                                const head = block.head.map((x, i) => (i === cIdx ? val : x));
                                updateBlock(bIdx, { ...block, head });
                              }}
                              className="bg-enji-light/40 font-bold"
                            />
                          ))}
                        </div>
                        {block.rows.map((row, rIdx) => (
                          <div key={rIdx} className="flex items-center gap-2">
                            <div
                              className="grid flex-1 gap-2"
                              style={{ gridTemplateColumns: `repeat(${block.head.length}, minmax(0, 1fr))` }}
                            >
                              {block.head.map((_, cIdx) => (
                                <TextInput
                                  key={cIdx}
                                  value={row[cIdx] ?? ""}
                                  onChange={(val) => {
                                    const rows = block.rows.map((r, ri) =>
                                      ri === rIdx
                                        ? block.head.map((__, ci) => (ci === cIdx ? val : r[ci] ?? ""))
                                        : r,
                                    );
                                    updateBlock(bIdx, { ...block, rows });
                                  }}
                                />
                              ))}
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                updateBlock(bIdx, {
                                  ...block,
                                  rows: block.rows.filter((_, ri) => ri !== rIdx),
                                })
                              }
                              aria-label="行を削除"
                              className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-xl bg-white text-red-500 ring-1 ring-black/10 hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() =>
                            updateBlock(bIdx, {
                              ...block,
                              rows: [...block.rows, block.head.map(() => "")],
                            })
                          }
                          className="cursor-pointer rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-enji ring-1 ring-enji/30 hover:bg-enji hover:text-white"
                        >
                          ＋ 表の行を追加
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-black/15 bg-white p-10 text-center text-sm text-nezumi">
            「新しいお知らせを書く」を押して記事を作成してください。
          </div>
        )}
      </div>
    </div>
  );
}
