"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLang } from "./LanguageProvider";

type Props = {
  text: string;
  label?: string;
  labelEn?: string;
  className?: string;
  variant?: "primary" | "light" | "dark" | "outline";
};

/** ワンクリックでテキスト（メールアドレス等）をコピーするボタン */
export default function CopyButton({ text, label, labelEn, className, variant = "outline" }: Props) {
  const { isEn } = useLang();
  const [copied, setCopied] = useState(false);

  const displayLabel = isEn ? (labelEn ?? "Copy Email") : (label ?? "アドレスをコピー");
  const copiedLabel = isEn ? "Copied!" : "コピーしました";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // 古いブラウザ向けフォールバック
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const styles = {
    primary: "bg-enji text-white shadow-lg shadow-enji/20 hover:bg-enji-dark",
    light: "bg-white text-ink hover:bg-paper",
    dark: "bg-ink text-white hover:bg-nezumi-dark dark:bg-white/12 dark:ring-1 dark:ring-white/20 dark:hover:bg-white/20",
    outline: "border border-nezumi/40 bg-white text-ink hover:border-enji hover:text-enji",
  }[variant];

  return (
    <button
      type="button"
      onClick={copy}
      aria-live="polite"
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition-colors",
        styles,
        copied && (variant === "primary" ? "!bg-emerald-600 !text-white" : "!border-emerald-600 !text-emerald-700 dark:!border-emerald-400 dark:!text-emerald-300"),
        className,
      )}
    >
      {copied ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
      {copied ? copiedLabel : displayLabel}
    </button>
  );
}
