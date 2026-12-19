"use client";

import { useRef, useState, type ReactNode } from "react";
import { Image as ImageIcon, Upload } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  prepareImageUpload,
  resolvePreviewSrc,
  type StagedUpload,
} from "./imageUpload";

export function Field({
  label,
  hint,
  required,
  guide,
  children,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  /** プレビュー画面の対応番号バッジ（例: "①", "②"） */
  guide?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-ink">
        {guide && (
          <span className="inline-grid h-5 min-w-5 place-items-center rounded-full bg-enji px-1 text-[10px] font-bold leading-none text-white shadow-2xs">
            {guide}
          </span>
        )}
        {label}
        {required && <span className="rounded bg-enji/10 px-1.5 py-0.5 text-[10px] text-enji">必須</span>}
      </span>
      {hint && <span className="mt-0.5 block text-[11px] text-nezumi">{hint}</span>}
      <div className="mt-1.5">{children}</div>
    </label>
  );
}

export function TextInput({
  value,
  onChange,
  placeholder,
  type = "text",
  className,
}: {
  value: string | number;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  className?: string;
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={cn(
        "w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-sm text-ink transition focus:border-enji focus:outline-none focus:ring-2 focus:ring-enji/15",
        className,
      )}
    />
  );
}

export function TextArea({
  value,
  onChange,
  placeholder,
  rows = 3,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  className?: string;
}) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className={cn(
        "w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-ink transition focus:border-enji focus:outline-none focus:ring-2 focus:ring-enji/15",
        className,
      )}
    />
  );
}

export function SelectInput({
  value,
  onChange,
  options,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  className?: string;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={cn(
        "w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-sm text-ink transition focus:border-enji focus:outline-none focus:ring-2 focus:ring-enji/15",
        className,
      )}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}

export function PhotoUploader({
  src,
  stagedPreviews,
  folder,
  prefix,
  onUploaded,
  label = "写真をアップロード・差し替え",
  aspect = "video",
  objectPosition,
}: {
  src?: string;
  stagedPreviews: Record<string, string>;
  folder: "members" | "news" | "history" | "events" | "recruit" | "hero";
  prefix?: string;
  onUploaded: (upload: StagedUpload) => void;
  label?: string;
  aspect?: "video" | "square" | "auto";
  objectPosition?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const preview = resolvePreviewSrc(src, stagedPreviews);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const uploaded = await prepareImageUpload(file, folder, prefix);
      onUploaded(uploaded);
    } catch (e) {
      setError(e instanceof Error ? e.message : "写真の処理に失敗しました。");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <div
        className={cn(
          "relative overflow-hidden rounded-2xl border border-dashed border-black/15 bg-paper",
          aspect === "video" && "aspect-video",
          aspect === "square" && "aspect-square max-w-[240px]",
          aspect === "auto" && "min-h-[140px]",
        )}
      >
        {preview ? (
          <img
            src={preview}
            alt="プレビュー"
            className={cn(
              "h-full w-full object-cover",
              aspect === "auto" && "max-h-64 object-contain",
            )}
            style={objectPosition ? { objectPosition } : undefined}
          />
        ) : (
          <div className="flex h-full min-h-[140px] flex-col items-center justify-center gap-2 p-4 text-center text-xs text-nezumi">
            <ImageIcon className="h-7 w-7 opacity-50" aria-hidden />
            <span>写真が未設定です</span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />
        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-enji/30 bg-white px-3.5 py-2 text-xs font-bold text-enji transition hover:bg-enji hover:text-white disabled:opacity-50"
        >
          <Upload className="h-3.5 w-3.5" aria-hidden />
          {busy ? "写真を最適化中..." : label}
        </button>
        {src && (
          <span className="truncate text-[11px] text-nezumi" title={src}>
            {src}
          </span>
        )}
      </div>
      {error && <p className="text-xs font-bold text-red-600">{error}</p>}
    </div>
  );
}
