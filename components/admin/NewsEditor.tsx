"use client";

import { useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Camera,
  Image as ImageIcon,
  Plus,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import {
  countArticlePhotos,
  getArticleGallery,
  type NewsArticle,
  type NewsBlock,
  type NewsCategory,
  type NewsPhoto,
} from "@/lib/data";
import { cn } from "@/lib/utils";
import { AdminPreviewPanel, PreviewPin } from "./AdminPreviewKit";
import { Field, SelectInput, TextArea, TextInput } from "./AdminPrimitives";
import { prepareImageUpload, resolvePreviewSrc, type StagedUpload } from "./imageUpload";

const categories: NewsCategory[] = ["大会", "新歓", "活動報告", "ご支援"];

/** 複数写真をまとめてアップロード・並べ替え・キャプション編集できる共通パネル */
function MultiPhotoManager({
  photos,
  onChange,
  stagedPreviews,
  onStageImage,
  prefix,
  defaultAlt,
  showCoverBadge = false,
  emptyHint = "「写真を追加」から1枚〜複数枚の写真をまとめて選べます。",
}: {
  photos: NewsPhoto[];
  onChange: (next: NewsPhoto[]) => void;
  stagedPreviews: Record<string, string>;
  onStageImage: (upload: StagedUpload) => void;
  prefix: string;
  defaultAlt: string;
  showCoverBadge?: boolean;
  emptyHint?: string;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busyText, setBusyText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const list = Array.from(files);
    setError(null);
    const added: NewsPhoto[] = [];
    try {
      for (let i = 0; i < list.length; i++) {
        setBusyText(`写真を最適化中 (${i + 1}/${list.length})...`);
        const upload = await prepareImageUpload(list[i], "news", prefix);
        onStageImage(upload);
        added.push({
          src: upload.publicPath,
          alt: defaultAlt || "お知らせの写真",
        });
      }
      onChange([...photos, ...added]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "写真の処理に失敗しました。");
    } finally {
      setBusyText(null);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const movePhoto = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= photos.length) return;
    const copy = [...photos];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    onChange(copy);
  };

  const setAsCover = (idx: number) => {
    if (idx <= 0 || idx >= photos.length) return;
    const picked = photos[idx];
    const rest = photos.filter((_, i) => i !== idx);
    onChange([picked, ...rest]);
  };

  const updateCaption = (idx: number, caption: string) => {
    onChange(
      photos.map((p, i) =>
        i === idx
          ? { ...p, caption: caption || undefined, alt: caption || p.alt || defaultAlt }
          : p,
      ),
    );
  };

  const removePhoto = (idx: number) => {
    onChange(photos.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-paper px-2.5 py-1 text-[11px] font-bold text-nezumi-dark">
          <Camera className="h-3.5 w-3.5 text-enji" aria-hidden />
          現在 {photos.length}枚
        </span>
        <div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => void handleFiles(e.target.files)}
          />
          <button
            type="button"
            disabled={Boolean(busyText)}
            onClick={() => fileRef.current?.click()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-enji px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-enji-dark disabled:opacity-50"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden />
            {busyText ?? "写真を追加（複数選択OK）"}
          </button>
        </div>
      </div>

      {error && <p className="text-xs font-bold text-red-600">{error}</p>}

      {photos.length === 0 ? (
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-black/15 bg-paper/70 px-4 py-8 text-center text-xs text-nezumi transition hover:border-enji/40 hover:text-enji"
        >
          <ImageIcon className="h-7 w-7 opacity-60" aria-hidden />
          <span>{emptyHint}</span>
        </button>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
          {photos.map((photo, idx) => {
            const preview = resolvePreviewSrc(photo.src, stagedPreviews);
            const isCover = showCoverBadge && idx === 0;
            return (
              <div
                key={`${photo.src}-${idx}`}
                className={cn(
                  "flex flex-col overflow-hidden rounded-2xl border bg-white",
                  isCover ? "border-enji ring-2 ring-enji/20" : "border-black/10",
                )}
              >
                <div className="relative aspect-[16/10] bg-paper">
                  {preview ? (
                    <img
                      src={preview}
                      alt={photo.alt || ""}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="grid h-full place-items-center text-xs text-nezumi">
                      画像なし
                    </div>
                  )}
                  <span
                    className={cn(
                      "absolute left-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-bold shadow-xs",
                      isCover ? "bg-enji text-white" : "bg-black/65 text-white",
                    )}
                  >
                    {isCover ? "表紙（1枚目）" : `${idx + 1}枚目`}
                  </span>
                </div>

                <div className="flex flex-1 flex-col gap-2 p-2.5">
                  <input
                    type="text"
                    value={photo.caption ?? ""}
                    onChange={(e) => updateCaption(idx, e.target.value)}
                    placeholder="キャプション（任意）"
                    className="w-full rounded-lg border border-black/12 bg-paper/50 px-2.5 py-1.5 text-xs text-ink placeholder:text-nezumi/70 focus:border-enji focus:bg-white focus:outline-none"
                  />

                  <div className="mt-auto flex items-center justify-between gap-1 pt-0.5">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => movePhoto(idx, -1)}
                        disabled={idx === 0}
                        aria-label="前へ移動"
                        title="前へ移動"
                        className="grid h-7 w-7 cursor-pointer place-items-center rounded-lg bg-paper text-nezumi-dark transition hover:text-enji disabled:opacity-30"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => movePhoto(idx, 1)}
                        disabled={idx === photos.length - 1}
                        aria-label="後ろへ移動"
                        title="後ろへ移動"
                        className="grid h-7 w-7 cursor-pointer place-items-center rounded-lg bg-paper text-nezumi-dark transition hover:text-enji disabled:opacity-30"
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      {showCoverBadge && idx > 0 && (
                        <button
                          type="button"
                          onClick={() => setAsCover(idx)}
                          title="この写真を表紙（アイキャッチ）にする"
                          className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg bg-enji-light/70 px-2 text-[10px] font-bold text-enji transition hover:bg-enji hover:text-white"
                        >
                          <Star className="h-3 w-3" aria-hidden />
                          表紙に
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => removePhoto(idx)}
                      aria-label="この写真を削除"
                      title="削除"
                      className="grid h-7 w-7 cursor-pointer place-items-center rounded-lg bg-paper text-red-500 transition hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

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
  const [previewMode, setPreviewMode] = useState<string>("detail");
  const current = items[selectedIdx] ?? null;

  const updateCurrent = (patch: Partial<NewsArticle>) => {
    if (selectedIdx < 0 || selectedIdx >= items.length) return;
    onChange(items.map((item, i) => (i === selectedIdx ? { ...item, ...patch } : item)));
  };

  /** 記事トップの複数写真を更新し、先頭をアイキャッチ(image)にも自動同期 */
  const updateGallery = (nextPhotos: NewsPhoto[]) => {
    if (!current) return;
    const cover = nextPhotos[0];
    updateCurrent({
      images: nextPhotos,
      image: cover
        ? { src: cover.src, alt: cover.caption || cover.alt || current.title }
        : { alt: current.title },
    });
  };

  const addArticle = () => {
    const today = new Date().toISOString().slice(0, 10);
    const id = `news-${today}-${Date.now().toString(36).slice(-4)}`;
    const defaultPhoto: NewsPhoto = {
      src: "/images/events/intercollege/01.jpg",
      alt: "お知らせのアイキャッチ写真",
    };
    const fresh: NewsArticle = {
      id,
      title: "新しいお知らせ",
      date: today,
      category: "活動報告",
      excerpt: "一覧に表示される要約文をここに記入してください。",
      image: { src: defaultPhoto.src, alt: defaultPhoto.alt },
      images: [defaultPhoto],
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
      block = {
        type: "table",
        head: ["種目", "クルー", "結果"],
        rows: [["男子シングルスカル", "氏名", "1着"]],
      };
    else if (type === "images") block = { type: "images", images: [] };
    else block = { type: "link", label: "詳しく見る", href: "https://" };
    updateCurrent({ body: [...current.body, block] });
  };

  const currentGallery = current ? getArticleGallery(current) : [];
  const coverPreview = current ? resolvePreviewSrc(current.image.src, stagedPreviews) : undefined;

  return (
    <div className="space-y-5">
      {/* 上部：横スクロール記事セレクター＋新規作成バー */}
      <div className="rounded-3xl border border-black/8 bg-[#fdfbf7] p-4 shadow-[0_8px_24px_-18px_rgba(20,33,61,0.18)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-block h-4 w-1 rounded-full bg-enji" />
            <p className="text-xs font-bold text-ink">
              編集する記事を選ぶ
              <span className="ml-1.5 rounded-full bg-[#efe8dc] px-2 py-0.5 font-display text-[11px] font-semibold text-enji">
                {items.length}件
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={addArticle}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-enji px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-enji-dark"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden />
            新しいお知らせを書く
          </button>
        </div>

        <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1.5 [scrollbar-width:thin]">
          {items.map((article, idx) => {
            const thumb = resolvePreviewSrc(article.image.src, stagedPreviews);
            const active = idx === selectedIdx;
            const photoCount = countArticlePhotos(article);
            return (
              <button
                key={article.id + idx}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={cn(
                  "flex w-[240px] shrink-0 cursor-pointer items-center gap-3 rounded-2xl border p-2.5 text-left transition",
                  active
                    ? "border-enji bg-enji-light/45 shadow-sm ring-2 ring-enji/20"
                    : "border-black/8 bg-white hover:border-enji/35",
                )}
              >
                <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded-xl bg-paper">
                  {thumb && <img src={thumb} alt="" className="h-full w-full object-cover" />}
                  {photoCount >= 2 && (
                    <span className="absolute bottom-0.5 right-0.5 inline-flex items-center gap-0.5 rounded bg-black/70 px-1 py-0.5 text-[8.5px] font-bold text-white">
                      <Camera className="h-2 w-2" aria-hidden />
                      {photoCount}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[10px]">
                    <span className="rounded bg-enji/10 px-1.5 py-0.5 font-bold text-enji">
                      {article.category}
                    </span>
                    <span className="truncate font-display text-nezumi">{article.date}</span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[11.5px] font-bold leading-snug text-ink">
                    {article.title}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 下部：広々2ペイン（左7列エディター ＋ 右5列ブラウザプレビュー） */}
      <div className="grid items-start gap-6 xl:grid-cols-12">
        {/* 左：記事エディター */}
        <div className="xl:col-span-7">
          {current ? (
            <div className="space-y-6 rounded-3xl border border-black/8 bg-[#fdfbf7] p-5 shadow-[0_8px_28px_-18px_rgba(20,33,61,0.18)] sm:p-6">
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

            <Field guide="①" label="記事タイトル" hint="一覧カードと記事ページ最上部の大見出しに表示されます" required>
              <TextInput
                value={current.title}
                onChange={(title) => updateCurrent({ title })}
                placeholder="例：第54回インカレ結果報告"
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-3">
              <Field guide="②" label="公開日" required>
                <TextInput
                  type="date"
                  value={current.date}
                  onChange={(date) => updateCurrent({ date })}
                />
              </Field>
              <Field guide="③" label="カテゴリ" required>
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

            <Field guide="④" label="一覧に表示する短い説明（1〜2行）" hint="トップページやお知らせ一覧カードの概要文になります">
              <TextArea
                rows={2}
                value={current.excerpt}
                onChange={(excerpt) => updateCurrent({ excerpt })}
              />
            </Field>

            {/* 記事の写真ギャラリー（複数枚対応・1枚目が表紙） */}
            <div className="space-y-3 rounded-2xl border border-black/8 bg-paper/45 p-4">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-bold text-ink">
                  <span className="inline-grid h-5 min-w-5 place-items-center rounded-full bg-enji px-1 text-[10px] text-white">
                    ⑤
                  </span>
                  記事の写真（複数枚OK・1枚目が一覧の表紙になります）
                </p>
                <p className="mt-0.5 text-[11px] text-nezumi">
                  2枚以上入れると、記事ページのトップで切り替え＆拡大できるギャラリーとして表示されます。
                </p>
              </div>
              <MultiPhotoManager
                photos={currentGallery}
                onChange={updateGallery}
                stagedPreviews={stagedPreviews}
                onStageImage={onStageImage}
                prefix={current.id}
                defaultAlt={current.title}
                showCoverBadge
                emptyHint="「写真を追加（複数選択OK）」から記事の写真を1枚〜複数枚まとめてアップロードできます。"
              />
            </div>

            {/* 本文ブロック */}
            <div className="space-y-4 border-t border-black/8 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 text-sm font-bold text-ink">
                  <span className="inline-grid h-5 min-w-5 place-items-center rounded-full bg-enji px-1 text-[10px] text-white">
                    ⑥
                  </span>
                  本文ブロック（上から順に表示）
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { type: "p" as const, label: "＋ 段落" },
                    { type: "h2" as const, label: "＋ 小見出し" },
                    { type: "images" as const, label: "＋ 写真" },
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
                        {block.type === "images" && "写真（本文中に1枚〜複数枚挿入）"}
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

                    {block.type === "images" && (
                      <div className="space-y-2">
                        <p className="text-[11px] text-nezumi">
                          1枚なら大きく表示、2枚以上なら並べて表示されます（閲覧者はタップで拡大可能）。
                        </p>
                        <MultiPhotoManager
                          photos={block.images}
                          onChange={(images) => updateBlock(bIdx, { type: "images", images })}
                          stagedPreviews={stagedPreviews}
                          onStageImage={onStageImage}
                          prefix={`${current.id}-b${bIdx}`}
                          defaultAlt={current.title}
                          emptyHint="「写真を追加（複数選択OK）」から本文に載せたい写真を選んでください。"
                        />
                      </div>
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
                        <div
                          className="grid gap-2"
                          style={{
                            gridTemplateColumns: `repeat(${block.head.length}, minmax(0, 1fr))`,
                          }}
                        >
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
                              style={{
                                gridTemplateColumns: `repeat(${block.head.length}, minmax(0, 1fr))`,
                              }}
                            >
                              {block.head.map((_, cIdx) => (
                                <TextInput
                                  key={cIdx}
                                  value={row[cIdx] ?? ""}
                                  onChange={(val) => {
                                    const rows = block.rows.map((r, ri) =>
                                      ri === rIdx
                                        ? block.head.map((__, ci) =>
                                            ci === cIdx ? val : r[ci] ?? "",
                                          )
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
          <div className="rounded-3xl border border-dashed border-black/15 bg-[#fdfbf7] p-10 text-center text-sm text-nezumi">
            「新しいお知らせを書く」を押して記事を作成してください。
          </div>
        )}
      </div>

      {/* 右：リアルタイムプレビュー＋番号対応ガイド */}
      <div className="xl:col-span-5">
        {current && (
          <AdminPreviewPanel
            title="お知らせ ライブプレビュー"
            subtitle="一覧カードと記事ページ両方の見た目を確認できます"
            previewUrl={
              previewMode === "card"
                ? "chibaunivcrew.vercel.app/news"
                : `chibaunivcrew.vercel.app/news/${current.id}`
            }
            modes={[
              { id: "detail", label: "記事詳細ページ" },
              { id: "card", label: "一覧カード（トップ等）" },
            ]}
            activeMode={previewMode}
            onChangeMode={setPreviewMode}
            legend={[
              { num: "①", label: "タイトル" },
              { num: "②", label: "公開日" },
              { num: "③", label: "カテゴリ" },
              { num: "④", label: "短い説明" },
              { num: "⑤", label: "記事写真" },
              { num: "⑥", label: "本文ブロック" },
            ]}
          >
            {(showGuides) =>
              previewMode === "card" ? (
                <div className="mx-auto max-w-[300px] overflow-hidden rounded-2xl bg-[#fdfbf7] shadow-md ring-1 ring-black/8">
                  <div className="relative aspect-[16/10] bg-paper">
                    {coverPreview ? (
                      <img src={coverPreview} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="grid h-full place-items-center text-xs text-nezumi">
                        写真未設定
                      </div>
                    )}
                    <div className="absolute left-2 top-2">
                      <PreviewPin num="⑤" label="表紙（1枚目）" show={showGuides} />
                    </div>
                  </div>
                  <div className="space-y-2 p-4">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-enji px-2 py-0.5 text-[10px] font-bold text-white">
                        {current.category}
                      </span>
                      <PreviewPin num="③" show={showGuides} />
                      <span className="font-display text-[11px] tracking-wider text-nezumi">
                        {current.date.replaceAll("-", ".")}
                      </span>
                      <PreviewPin num="②" show={showGuides} />
                    </div>
                    <div className="flex items-start gap-1.5">
                      <PreviewPin num="①" show={showGuides} className="mt-0.5 shrink-0" />
                      <p className="font-serif text-sm font-bold leading-snug text-ink">
                        {current.title || "（記事タイトル）"}
                      </p>
                    </div>
                    <div className="flex items-start gap-1.5">
                      <PreviewPin num="④" show={showGuides} className="mt-0.5 shrink-0" />
                      <p className="line-clamp-3 text-xs leading-relaxed text-nezumi-dark">
                        {current.excerpt || "（一覧に表示する短い説明）"}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="overflow-hidden rounded-2xl bg-[#fdfbf7] shadow-md ring-1 ring-black/8">
                  {/* 記事詳細ヒーロー */}
                  <div className="hero-gradient px-4 pb-10 pt-5 text-white">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold">
                        {current.category}
                      </span>
                      <PreviewPin num="③" show={showGuides} />
                      <span className="font-display text-[11px] tracking-widest text-white/80">
                        {current.date.replaceAll("-", ".")}
                      </span>
                      <PreviewPin num="②" show={showGuides} />
                    </div>
                    <div className="mt-2 flex items-start gap-1.5">
                      <PreviewPin num="①" show={showGuides} className="mt-1 shrink-0" />
                      <h4 className="font-serif text-base font-bold leading-snug">
                        {current.title || "（記事タイトル）"}
                      </h4>
                    </div>
                  </div>

                  {/* 写真ギャラリー */}
                  <div className="-mt-6 px-4">
                    <div className="relative overflow-hidden rounded-xl bg-paper shadow ring-1 ring-black/10">
                      {coverPreview ? (
                        <img
                          src={coverPreview}
                          alt=""
                          className="aspect-[16/10] w-full object-cover"
                        />
                      ) : (
                        <div className="grid aspect-[16/10] place-items-center text-xs text-nezumi">
                          写真未設定
                        </div>
                      )}
                      <div className="absolute left-2 top-2">
                        <PreviewPin
                          num="⑤"
                          label={currentGallery.length > 1 ? `ギャラリー(${currentGallery.length}枚)` : "記事写真"}
                          show={showGuides}
                        />
                      </div>
                    </div>
                    {currentGallery.length > 1 && (
                      <div className="mt-1.5 flex gap-1 overflow-x-auto pb-0.5">
                        {currentGallery.slice(0, 6).map((ph, i) => (
                          <img
                            key={`${ph.src}-${i}`}
                            src={resolvePreviewSrc(ph.src, stagedPreviews)}
                            alt=""
                            className={cn(
                              "h-9 w-12 shrink-0 rounded object-cover ring-1",
                              i === 0 ? "ring-enji" : "ring-black/10 opacity-75",
                            )}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  {/* 本文ブロック */}
                  <div className="space-y-3 px-4 pb-5 pt-4 text-xs leading-relaxed text-ink/90">
                    <div className="flex items-center gap-1.5">
                      <PreviewPin num="⑥" label="本文ブロック" show={showGuides} />
                    </div>
                    {current.body.map((b, i) => {
                      if (b.type === "h2") {
                        return (
                          <p
                            key={i}
                            className="border-l-4 border-enji pl-2.5 font-serif text-sm font-bold text-ink"
                          >
                            {b.text || "（小見出し）"}
                          </p>
                        );
                      }
                      if (b.type === "p") {
                        return (
                          <p key={i} className="whitespace-pre-line">
                            {b.text || "（段落テキスト）"}
                          </p>
                        );
                      }
                      if (b.type === "ul") {
                        return (
                          <ul key={i} className="space-y-1 rounded-xl bg-[#ece4d6]/70 p-3">
                            {b.items.filter(Boolean).map((it, j) => (
                              <li key={j} className="flex gap-2">
                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-enji" />
                                <span>{it}</span>
                              </li>
                            ))}
                          </ul>
                        );
                      }
                      if (b.type === "link") {
                        return (
                          <p key={i}>
                            <span className="inline-flex items-center gap-1 rounded-full bg-enji px-3.5 py-1.5 text-[11px] font-bold text-white">
                              {b.label || "リンクボタン"} ↗
                            </span>
                          </p>
                        );
                      }
                      if (b.type === "images") {
                        return (
                          <div key={i} className="grid grid-cols-2 gap-1.5">
                            {b.images.map((im, j) => (
                              <img
                                key={`${im.src}-${j}`}
                                src={resolvePreviewSrc(im.src, stagedPreviews)}
                                alt=""
                                className="aspect-[4/3] w-full rounded-lg object-cover ring-1 ring-black/10"
                              />
                            ))}
                          </div>
                        );
                      }
                      if (b.type === "table") {
                        return (
                          <div key={i} className="overflow-hidden rounded-xl border border-black/8 bg-[#fdfbf7]">
                            <div className="h-0.5 w-full bg-gradient-to-r from-enji via-[#b44358] to-[#c9a961]" />
                            <div className="overflow-x-auto">
                              <table className="w-full text-[10px]">
                                <thead className="border-b border-black/8 bg-[#efe8dc] text-nezumi-dark">
                                  <tr>
                                    {b.head.map((h, j) => (
                                      <th
                                        key={j}
                                        className={
                                          b.head.length === 3 && j === 2
                                            ? "px-2.5 py-1.5 text-right font-bold"
                                            : "px-2.5 py-1.5 text-left font-bold"
                                        }
                                      >
                                        {h}
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-black/6">
                                  {b.rows.map((r, ri) => (
                                    <tr key={ri}>
                                      {r.map((c, ci) => (
                                        <td
                                          key={ci}
                                          className={
                                            ci === 0
                                              ? "px-2.5 py-1.5 font-bold text-ink"
                                              : b.head.length === 3 && ci === 2
                                                ? "whitespace-nowrap px-2.5 py-1.5 text-right font-bold text-enji"
                                                : "px-2.5 py-1.5 text-nezumi-dark"
                                          }
                                        >
                                          {c}
                                        </td>
                                      ))}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    })}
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
