"use client";

import { useRef } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Eye,
  EyeOff,
  Image as ImageIcon,
  LayoutGrid,
  RotateCcw,
  Sliders,
  Trash2,
  Upload,
} from "lucide-react";
import type { HeroSlide, HomeSectionId, SiteConfig, SiteLayoutConfig } from "@/lib/data";
import { resolveLayoutConfig } from "@/lib/layout-config";
import { cn } from "@/lib/utils";
import { AdminPreviewPanel, PreviewPin } from "./AdminPreviewKit";
import { Field, PhotoUploader, SelectInput } from "./AdminPrimitives";
import { prepareImageUpload, resolvePreviewSrc, type StagedUpload } from "./imageUpload";

const SECTION_META: Record<HomeSectionId, { label: string; desc: string }> = {
  news: { label: "最新のお知らせ", desc: "ニュース記事カード一覧" },
  about: { label: "千葉大学漕艇部とは", desc: "部の概要＋写真・100+バッジ" },
  highlights: { label: "主な実績", desc: "濃紺背景のメダルカード＋モットー帯" },
  support: { label: "応援・ご支援のお願い", desc: "Giving Campaign・千葉大学基金カード" },
  sns: { label: "公式SNS", desc: "公式・新歓Instagramカード" },
  recruitCta: { label: "入部・見学バナー", desc: "最下部の入部案内CTA帯" },
};

const PAGE_HERO_LIST: {
  key: keyof NonNullable<SiteLayoutConfig["pageHeroes"]>;
  label: string;
}[] = [
  { key: "about", label: "部について (/about)" },
  { key: "history", label: "歴史 (/history)" },
  { key: "results", label: "戦績 (/results)" },
  { key: "news", label: "お知らせ (/news)" },
  { key: "recruit", label: "入部・見学 (/recruit)" },
  { key: "contact", label: "お問い合わせ (/contact)" },
];

export default function LayoutEditor({
  layout,
  site,
  onChange,
  stagedPreviews,
  onStageImage,
}: {
  layout?: SiteLayoutConfig;
  site: SiteConfig;
  onChange: (next: SiteLayoutConfig) => void;
  stagedPreviews: Record<string, string>;
  onStageImage: (upload: StagedUpload) => void;
}) {
  const resolved = resolveLayoutConfig(layout, false);
  const stripFileRef = useRef<HTMLInputElement>(null);

  const patchHome = (patch: Partial<NonNullable<SiteLayoutConfig["home"]>>) => {
    onChange({
      ...layout,
      home: {
        ...resolved.home,
        ...layout?.home,
        ...patch,
      },
    });
  };

  const patchAbout = (patch: Partial<NonNullable<SiteLayoutConfig["about"]>>) => {
    onChange({
      ...layout,
      about: {
        ...resolved.about,
        ...layout?.about,
        ...patch,
      },
    });
  };

  const patchPageHeroes = (patch: Partial<NonNullable<SiteLayoutConfig["pageHeroes"]>>) => {
    onChange({
      ...layout,
      pageHeroes: {
        ...resolved.pageHeroes,
        ...layout?.pageHeroes,
        ...patch,
      },
    });
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    const order = [...resolved.home.sectionOrder];
    const target = idx + dir;
    if (target < 0 || target >= order.length) return;
    [order[idx], order[target]] = [order[target], order[idx]];
    patchHome({ sectionOrder: order });
  };

  const toggleSection = (id: HomeSectionId) => {
    const hidden = new Set(resolved.home.hiddenSections);
    if (hidden.has(id)) hidden.delete(id);
    else hidden.add(id);
    patchHome({ hiddenSections: Array.from(hidden) });
  };

  const handleAddStripPhotos = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const added: HeroSlide[] = [];
    for (const file of Array.from(files)) {
      const upload = await prepareImageUpload(file, "events", "intro-strip");
      onStageImage(upload);
      added.push({
        src: upload.publicPath,
        alt: "千葉大学漕艇部の活動風景",
        position: "center 45%",
      });
    }
    patchAbout({ introStripPhotos: [...resolved.about.introStripPhotos, ...added] });
    if (stripFileRef.current) stripFileRef.current.value = "";
  };

  const moveStripPhoto = (idx: number, dir: -1 | 1) => {
    const list = [...resolved.about.introStripPhotos];
    const target = idx + dir;
    if (target < 0 || target >= list.length) return;
    [list[idx], list[target]] = [list[target], list[idx]];
    patchAbout({ introStripPhotos: list });
  };

  const removeStripPhoto = (idx: number) => {
    const list = resolved.about.introStripPhotos.filter((_, i) => i !== idx);
    if (list.length === 0) return;
    patchAbout({ introStripPhotos: list });
  };

  const resetAll = () => {
    if (!window.confirm("サイト全体の構成・オブジェクト配置・写真を初期状態に戻しますか？")) return;
    onChange({});
  };

  const firstHeroSrc = resolvePreviewSrc(
    site.hero.slides[0]?.src ?? "/images/events/intercollege/01.jpg",
    stagedPreviews,
  );

  return (
    <div className="grid items-start gap-6 xl:grid-cols-12">
      {/* 左：サイト構成・オブジェクト配置コントロール */}
      <div className="space-y-6 xl:col-span-7">
        {/* 上部リセットバー */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-enji/15 bg-[#fdfbf7] p-4 shadow-[0_8px_24px_-18px_rgba(20,33,61,0.18)]">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-enji-light text-enji">
              <LayoutGrid className="h-4 w-4" aria-hidden />
            </span>
            <div>
              <p className="text-xs font-bold text-ink">
                コード編集なしでサイト全体の構成・写真・配置を変更できます
              </p>
              <p className="text-[11px] text-nezumi">
                セクションの順番、文字や画像の左右位置、ロゴ透かし、各ページの写真まで右のプレビューを見ながら調整できます。
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-black/12 bg-paper px-3 py-1.5 text-xs font-bold text-nezumi-dark transition hover:border-enji hover:text-enji"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden />
            初期配置に戻す
          </button>
        </div>

        {/* 1. トップページのセクション順番・表示ON/OFF */}
        <section className="space-y-4 rounded-3xl border border-black/8 bg-[#fdfbf7] p-5 shadow-[0_8px_24px_-18px_rgba(20,33,61,0.18)] sm:p-6">
          <div className="flex items-center gap-2">
            <span className="inline-grid h-6 w-6 place-items-center rounded-full bg-enji text-xs font-bold text-white">
              ①
            </span>
            <div>
              <h3 className="font-serif text-base font-bold text-ink sm:text-lg">
                トップページのセクション構成（並び替え・表示切替）
              </h3>
              <p className="text-[11px] text-nezumi">
                上下ボタンで順番を入れ替え、目のボタンで表示／非表示を切り替えられます。
              </p>
            </div>
          </div>

          <div className="space-y-2">
            {resolved.home.sectionOrder.map((id, idx) => {
              const hidden = resolved.home.hiddenSections.includes(id);
              const meta = SECTION_META[id];
              return (
                <div
                  key={id}
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 transition",
                    hidden
                      ? "border-dashed border-black/15 bg-paper/40 opacity-60"
                      : "border-black/10 bg-paper/75",
                  )}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-white font-display text-xs font-bold text-enji ring-1 ring-black/8">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-ink">{meta.label}</p>
                      <p className="truncate text-[11px] text-nezumi">{meta.desc}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveSection(idx, -1)}
                      disabled={idx === 0}
                      aria-label="上へ移動"
                      className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg bg-white text-nezumi-dark ring-1 ring-black/10 hover:text-enji disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSection(idx, 1)}
                      disabled={idx === resolved.home.sectionOrder.length - 1}
                      aria-label="下へ移動"
                      className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg bg-white text-nezumi-dark ring-1 ring-black/10 hover:text-enji disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleSection(id)}
                      className={cn(
                        "ml-1 inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition",
                        hidden
                          ? "bg-white text-nezumi ring-1 ring-black/12 hover:text-enji"
                          : "bg-enji text-white",
                      )}
                    >
                      {hidden ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" aria-hidden />
                          非表示
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" aria-hidden />
                          表示中
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 2. トップ画面（ヒーロー）のオブジェクト配置・演出 */}
        <section className="space-y-4 rounded-3xl border border-black/8 bg-[#fdfbf7] p-5 shadow-[0_8px_24px_-18px_rgba(20,33,61,0.18)] sm:p-6">
          <div className="flex items-center gap-2">
            <span className="inline-grid h-6 w-6 place-items-center rounded-full bg-enji text-xs font-bold text-white">
              ②
            </span>
            <div>
              <h3 className="font-serif text-base font-bold text-ink sm:text-lg">
                トップ画面（ヒーロー）のオブジェクト配置・演出
              </h3>
              <p className="text-[11px] text-nezumi">
                「一漕入魂」とボタンの位置、透かしロゴの表示、オープニング演出を調整できます。
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="キャッチコピー・ボタンの横位置">
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: "left", label: "左寄せ", Icon: AlignLeft },
                    { id: "center", label: "中央", Icon: AlignCenter },
                    { id: "right", label: "右寄せ", Icon: AlignRight },
                  ] as const
                ).map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => patchHome({ heroTextAlign: id })}
                    className={cn(
                      "flex cursor-pointer items-center justify-center gap-1 rounded-xl border py-2 text-xs font-bold transition",
                      resolved.home.heroTextAlign === id
                        ? "border-enji bg-enji text-white"
                        : "border-black/12 bg-paper text-ink hover:border-enji",
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden />
                    {label}
                  </button>
                ))}
              </div>
            </Field>

            <Field label="PC表示時の縦位置">
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    { id: "bottom", label: "波の上（標準）" },
                    { id: "center", label: "画面中央" },
                  ] as const
                ).map(({ id, label }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => patchHome({ heroVerticalAlign: id })}
                    className={cn(
                      "cursor-pointer rounded-xl border py-2 text-xs font-bold transition",
                      resolved.home.heroVerticalAlign === id
                        ? "border-enji bg-enji text-white"
                        : "border-black/12 bg-paper text-ink hover:border-enji",
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </Field>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {[
              {
                key: "showCrestWatermark" as const,
                label: "部章の透かしを表示",
                checked: resolved.home.showCrestWatermark,
              },
              {
                key: "show100thWatermark" as const,
                label: "100周年ロゴの透かしを表示",
                checked: resolved.home.show100thWatermark,
              },
              {
                key: "showScrollIndicator" as const,
                label: "下部の「SCROLL」案内を表示",
                checked: resolved.home.showScrollIndicator,
              },
              {
                key: "heroRandomize" as const,
                label: "背景写真を毎回ランダム表示",
                checked: resolved.home.heroRandomize,
              },
              {
                key: "splashEnabled" as const,
                label: "初回アクセス時のオープニング演出",
                checked: resolved.home.splashEnabled,
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex cursor-pointer items-center gap-2.5 rounded-xl bg-paper px-3.5 py-2.5 text-xs font-bold text-ink"
              >
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={(e) => patchHome({ [item.key]: e.target.checked })}
                  className="h-4 w-4 accent-[#7A2332]"
                />
                {item.label}
              </label>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label={`背景スライドの切替間隔：${resolved.home.heroIntervalSec}秒`}
            >
              <input
                type="range"
                min={3}
                max={10}
                step={0.5}
                value={resolved.home.heroIntervalSec}
                onChange={(e) => patchHome({ heroIntervalSec: Number(e.target.value) })}
                className="w-full accent-[#7A2332]"
              />
            </Field>
            <Field
              label={`オープニング演出の長さ：${resolved.home.splashDurationSec}秒`}
            >
              <input
                type="range"
                min={2}
                max={6}
                step={0.5}
                value={resolved.home.splashDurationSec}
                disabled={!resolved.home.splashEnabled}
                onChange={(e) => patchHome({ splashDurationSec: Number(e.target.value) })}
                className="w-full accent-[#7A2332] disabled:opacity-40"
              />
            </Field>
          </div>
        </section>

        {/* 3. トップ各セクションの写真・左右配置・件数 */}
        <section className="space-y-5 rounded-3xl border border-black/8 bg-[#fdfbf7] p-5 shadow-[0_8px_24px_-18px_rgba(20,33,61,0.18)] sm:p-6">
          <div className="flex items-center gap-2">
            <span className="inline-grid h-6 w-6 place-items-center rounded-full bg-enji text-xs font-bold text-white">
              ③
            </span>
            <div>
              <h3 className="font-serif text-base font-bold text-ink sm:text-lg">
                トップページ各セクションの写真・左右配置・表示数
              </h3>
              <p className="text-[11px] text-nezumi">
                これまで固定だった写真や左右レイアウトも自由に差し替え・入替できます。
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="最新のお知らせ 表示件数">
              <SelectInput
                value={String(resolved.home.newsCount)}
                onChange={(v) => patchHome({ newsCount: Number(v) })}
                options={[
                  { value: "2", label: "2件" },
                  { value: "4", label: "4件（標準）" },
                  { value: "6", label: "6件" },
                  { value: "8", label: "8件" },
                ]}
              />
            </Field>
            <Field label="主な実績カード 表示件数">
              <SelectInput
                value={String(resolved.home.highlightsCount)}
                onChange={(v) => patchHome({ highlightsCount: Number(v) })}
                options={[
                  { value: "3", label: "3件（1行）" },
                  { value: "6", label: "6件（標準・2行）" },
                  { value: "9", label: "9件（3行）" },
                ]}
              />
            </Field>
          </div>

          {/* About Us セクション */}
          <div className="space-y-3 rounded-2xl bg-paper p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold text-enji">「千葉大学漕艇部とは」セクション</p>
              <div className="flex gap-1.5">
                {(
                  [
                    { id: "image-left", label: "写真が左" },
                    { id: "image-right", label: "写真が右" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => patchHome({ aboutLayout: opt.id })}
                    className={cn(
                      "cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-bold transition",
                      resolved.home.aboutLayout === opt.id
                        ? "bg-enji text-white"
                        : "bg-white text-nezumi-dark ring-1 ring-black/10 hover:text-enji",
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            <PhotoUploader
              src={resolved.home.aboutImage.src}
              stagedPreviews={stagedPreviews}
              folder="events"
              prefix="home-about"
              label="「千葉大学漕艇部とは」の写真を変更"
              onUploaded={(upload) => {
                onStageImage(upload);
                patchHome({
                  aboutImage: {
                    ...resolved.home.aboutImage,
                    src: upload.publicPath,
                  },
                });
              }}
            />
            <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-ink">
              <input
                type="checkbox"
                checked={resolved.home.showAboutBadge}
                onChange={(e) => patchHome({ showAboutBadge: e.target.checked })}
                className="h-4 w-4 accent-[#7A2332]"
              />
              写真右下に「100+ YEARS SINCE 1924」バッジを表示する
            </label>
          </div>

          {/* 応援・ご支援セクション */}
          <div className="space-y-3 rounded-2xl bg-paper p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold text-enji">「応援・ご支援のお願い」セクション</p>
              <div className="flex gap-1.5">
                {(
                  [
                    { id: "giving-left", label: "Givingが左（標準）" },
                    { id: "fund-left", label: "千葉大基金が左" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => patchHome({ supportLayout: opt.id })}
                    className={cn(
                      "cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-bold transition",
                      resolved.home.supportLayout === opt.id
                        ? "bg-enji text-white"
                        : "bg-white text-nezumi-dark ring-1 ring-black/10 hover:text-enji",
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            <PhotoUploader
              src={resolved.home.supportFundImage.src}
              stagedPreviews={stagedPreviews}
              folder="events"
              prefix="support-fund"
              label="千葉大学基金カードの写真を変更"
              onUploaded={(upload) => {
                onStageImage(upload);
                patchHome({
                  supportFundImage: {
                    ...resolved.home.supportFundImage,
                    src: upload.publicPath,
                  },
                });
              }}
            />
          </div>
        </section>

        {/* 4. 「部について」ページ（CLUB PROFILE上の横流れフォトスライド＆配置） */}
        <section className="space-y-4 rounded-3xl border border-black/8 bg-[#fdfbf7] p-5 shadow-[0_8px_24px_-18px_rgba(20,33,61,0.18)] sm:p-6">
          <div className="flex items-center gap-2">
            <span className="inline-grid h-6 w-6 place-items-center rounded-full bg-enji text-xs font-bold text-white">
              ④
            </span>
            <div>
              <h3 className="font-serif text-base font-bold text-ink sm:text-lg">
                「部について」ページ構成・部紹介フェードスライドショー
              </h3>
              <p className="text-[11px] text-nezumi">
                CLUB PROFILE の左右配置、部員紹介の列数、部紹介トップでゆっくりフェード切替される写真を編集できます。
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="CLUB PROFILE の配置">
              <SelectInput
                value={resolved.about.introLayout}
                onChange={(v) =>
                  patchAbout({ introLayout: v as "profile-right" | "profile-left" })
                }
                options={[
                  { value: "profile-right", label: "右側（標準）" },
                  { value: "profile-left", label: "左側" },
                ]}
              />
            </Field>
            <Field label="フェード切替の速さ">
              <SelectInput
                value={resolved.about.introStripSpeed}
                onChange={(v) =>
                  patchAbout({ introStripSpeed: v as "slow" | "normal" | "fast" })
                }
                options={[
                  { value: "slow", label: "とてもゆっくり（約7.5秒）" },
                  { value: "normal", label: "ゆっくり標準（約5.5秒）" },
                  { value: "fast", label: "やや速め（約4.0秒）" },
                ]}
              />
            </Field>
            <Field label="部員カードのPC列数">
              <SelectInput
                value={String(resolved.about.memberColumns)}
                onChange={(v) => patchAbout({ memberColumns: Number(v) === 3 ? 3 : 4 })}
                options={[
                  { value: "4", label: "4列（標準）" },
                  { value: "3", label: "3列（大きめ表示）" },
                ]}
              />
            </Field>
          </div>

          <div className="space-y-3 rounded-2xl bg-paper p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold text-ink">
                部紹介フェード写真（現在 {resolved.about.introStripPhotos.length}枚）
              </p>
              <div>
                <input
                  ref={stripFileRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => void handleAddStripPhotos(e.target.files)}
                />
                <button
                  type="button"
                  onClick={() => stripFileRef.current?.click()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-enji px-3 py-1.5 text-xs font-bold text-white hover:bg-enji-dark"
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden />
                  写真を追加（複数OK）
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {resolved.about.introStripPhotos.map((p, idx) => (
                <div
                  key={`${p.src}-${idx}`}
                  className="overflow-hidden rounded-xl border border-black/10 bg-white"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-paper">
                    <img
                      src={resolvePreviewSrc(p.src, stagedPreviews)}
                      alt={p.alt}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex items-center justify-between p-1.5">
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => moveStripPhoto(idx, -1)}
                        disabled={idx === 0}
                        aria-label="左へ"
                        className="grid h-6 w-6 cursor-pointer place-items-center rounded bg-paper text-nezumi-dark hover:text-enji disabled:opacity-30"
                      >
                        <ArrowLeft className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveStripPhoto(idx, 1)}
                        disabled={idx === resolved.about.introStripPhotos.length - 1}
                        aria-label="右へ"
                        className="grid h-6 w-6 cursor-pointer place-items-center rounded bg-paper text-nezumi-dark hover:text-enji disabled:opacity-30"
                      >
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeStripPhoto(idx)}
                      disabled={resolved.about.introStripPhotos.length <= 1}
                      aria-label="削除"
                      className="grid h-6 w-6 cursor-pointer place-items-center rounded text-red-500 hover:bg-red-50 disabled:opacity-30"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. 各下層ページのヘッダー背景写真 */}
        <section className="space-y-4 rounded-3xl border border-black/8 bg-[#fdfbf7] p-5 shadow-[0_8px_24px_-18px_rgba(20,33,61,0.18)] sm:p-6">
          <div className="flex items-center gap-2">
            <span className="inline-grid h-6 w-6 place-items-center rounded-full bg-enji text-xs font-bold text-white">
              ⑤
            </span>
            <div>
              <h3 className="font-serif text-base font-bold text-ink sm:text-lg">
                各ページのヘッダー背景写真（うっすら重ねる演出）
              </h3>
              <p className="text-[11px] text-nezumi">
                各ページ上部の臙脂バナーにうっすら重ねる背景写真です。お好みの写真へ差し替えたり「写真を外す」で無地にすることもできます。
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {PAGE_HERO_LIST.map(({ key, label }) => {
              const currentSrc = resolved.pageHeroes[key];
              return (
                <div key={key} className="space-y-2 rounded-2xl bg-paper p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-ink">{label}</p>
                    {currentSrc && (
                      <button
                        type="button"
                        onClick={() => patchPageHeroes({ [key]: "" })}
                        className="cursor-pointer text-[11px] font-bold text-red-600 hover:underline"
                      >
                        写真を外す
                      </button>
                    )}
                  </div>
                  <PhotoUploader
                    src={currentSrc}
                    stagedPreviews={stagedPreviews}
                    folder="hero"
                    prefix={`pagehero-${key}`}
                    label="背景写真を選択"
                    onUploaded={(upload) => {
                      onStageImage(upload);
                      patchPageHeroes({ [key]: upload.publicPath });
                    }}
                  />
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* 右：サイト構成リアルタイムプレビュー */}
      <div className="xl:col-span-5">
        <AdminPreviewPanel
          title="サイト構成 ライブプレビュー"
          subtitle="配置・順番・写真変更が即座に反映されます"
          previewUrl="chibaunivcrew.vercel.app"
          legend={[
            { num: "①", label: "セクション順番・ON/OFF" },
            { num: "②", label: "ヒーロー配置・透かし" },
            { num: "③", label: "写真・左右配置" },
            { num: "④", label: "部紹介フェード写真" },
            { num: "⑤", label: "各ページヘッダー背景" },
          ]}
        >
          {(showGuides) => (
            <div className="space-y-3">
              {/* ヒーロー縮小ライブプレビュー */}
              <div className="relative overflow-hidden rounded-2xl bg-ink text-white shadow-md ring-1 ring-black/10">
                <div
                  className={cn(
                    "relative flex min-h-[175px] flex-col p-4",
                    resolved.home.heroVerticalAlign === "center"
                      ? "justify-center"
                      : "justify-end pb-6",
                  )}
                >
                  {firstHeroSrc && (
                    <img
                      src={firstHeroSrc}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover opacity-65"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/30" />

                  {resolved.home.showCrestWatermark && (
                    <img
                      src="/images/logo-mono.png"
                      alt=""
                      className="pointer-events-none absolute bottom-2 left-2 h-14 w-14 opacity-20 invert"
                    />
                  )}
                  {resolved.home.show100thWatermark && (
                    <img
                      src="/images/logo-100th.png"
                      alt=""
                      className="pointer-events-none absolute bottom-3 right-3 h-9 w-auto opacity-25 invert"
                    />
                  )}

                  <div className="absolute left-2.5 top-2.5 z-20">
                    <PreviewPin num="②" label="ヒーロー配置" show={showGuides} />
                  </div>

                  <div
                    className={cn(
                      "relative z-10",
                      resolved.home.heroTextAlign === "center" && "text-center",
                      resolved.home.heroTextAlign === "right" && "text-right",
                    )}
                  >
                    <p className="font-display text-[8px] tracking-[0.26em] text-white/85">
                      OVER A CENTURY OF ROWING
                    </p>
                    <p className="mt-0.5 font-serif text-xl font-extrabold tracking-widest">
                      {site.hero.catchcopy.join(" ")}
                    </p>
                    <div
                      className={cn(
                        "mt-2 flex gap-1.5",
                        resolved.home.heroTextAlign === "center" && "justify-center",
                        resolved.home.heroTextAlign === "right" && "justify-end",
                      )}
                    >
                      <span className="rounded-full bg-enji px-2.5 py-1 text-[9px] font-bold">
                        見学・入部について →
                      </span>
                      <span className="rounded-full border border-white/75 bg-black/25 px-2.5 py-1 text-[9px] font-bold">
                        部について知る →
                      </span>
                    </div>
                  </div>
                  {resolved.home.showScrollIndicator && (
                    <span className="absolute bottom-1 left-1/2 z-10 -translate-x-1/2 font-display text-[7px] tracking-[0.3em] text-white/75">
                      SCROLL ↓
                    </span>
                  )}
                </div>
              </div>

              {/* トップページ セクション構成図 */}
              <div className="space-y-1.5 rounded-2xl bg-white p-3 ring-1 ring-black/8">
                <div className="flex items-center justify-between">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold text-ink">
                    <Sliders className="h-3.5 w-3.5 text-enji" aria-hidden />
                    トップページの縦並び構成
                  </p>
                  <PreviewPin num="①" label="順番・表示" show={showGuides} />
                </div>

                <div className="space-y-1.5 pt-1">
                  {resolved.home.sectionOrder.map((id, idx) => {
                    const hidden = resolved.home.hiddenSections.includes(id);
                    return (
                      <div
                        key={id}
                        className={cn(
                          "rounded-xl border px-3 py-2 text-[11px] transition",
                          hidden
                            ? "border-dashed border-black/15 bg-paper/40 text-nezumi line-through opacity-55"
                            : id === "highlights"
                              ? "border-ink bg-ink text-white"
                              : id === "recruitCta"
                                ? "border-enji bg-enji text-white"
                                : "border-black/8 bg-[#f5f0e6] text-ink",
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold">
                            {idx + 1}. {SECTION_META[id].label}
                          </span>
                          <span className="text-[10px] opacity-80">
                            {hidden
                              ? "非表示"
                              : id === "news"
                                ? `${resolved.home.newsCount}件表示`
                                : id === "about"
                                  ? resolved.home.aboutLayout === "image-left"
                                    ? "写真左・文右"
                                    : "文左・写真右"
                                  : id === "highlights"
                                    ? `${resolved.home.highlightsCount}件表示`
                                    : id === "support"
                                      ? resolved.home.supportLayout === "giving-left"
                                        ? "Giving左・基金右"
                                        : "基金左・Giving右"
                                      : "表示中"}
                          </span>
                        </div>
                        {!hidden && (id === "about" || id === "support") && (
                          <div className="mt-1.5 flex items-center gap-2">
                            <img
                              src={resolvePreviewSrc(
                                id === "about"
                                  ? resolved.home.aboutImage.src
                                  : resolved.home.supportFundImage.src,
                                stagedPreviews,
                              )}
                              alt=""
                              className="h-9 w-14 rounded-lg object-cover ring-1 ring-black/10"
                            />
                            <PreviewPin num="③" label="写真・左右" show={showGuides} />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 部紹介フェードバナー プレビュー */}
              <div className="space-y-2 rounded-2xl bg-white p-3 ring-1 ring-black/8">
                <div className="flex items-center justify-between gap-2">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold text-ink">
                    <ImageIcon className="h-3.5 w-3.5 text-enji" aria-hidden />
                    部紹介フェードバナー（{resolved.about.introStripPhotos.length}枚）
                  </p>
                  <PreviewPin num="④" show={showGuides} />
                </div>
                <div className="relative overflow-hidden rounded-xl bg-ink text-white">
                  {resolved.about.introStripPhotos[0]?.src && (
                    <img
                      src={resolvePreviewSrc(resolved.about.introStripPhotos[0].src, stagedPreviews)}
                      alt=""
                      className="aspect-[16/9] w-full object-cover opacity-80"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-3">
                    <p className="font-display text-[8px] tracking-[0.28em] text-[#f7e5b0]">
                      INTRODUCTION
                    </p>
                    <p className="font-serif text-base font-bold">部紹介</p>
                  </div>
                </div>
                <p className="text-[10px] text-nezumi">
                  CLUB PROFILE：{resolved.about.introLayout === "profile-right" ? "右側" : "左側"} ／ 部員一覧：PC{" "}
                  {resolved.about.memberColumns}列 ／ フェード速度：
                  {resolved.about.introStripSpeed === "slow"
                    ? "とてもゆっくり"
                    : resolved.about.introStripSpeed === "fast"
                      ? "やや速め"
                      : "ゆっくり標準"}
                </p>
              </div>
            </div>
          )}
        </AdminPreviewPanel>
      </div>
    </div>
  );
}
