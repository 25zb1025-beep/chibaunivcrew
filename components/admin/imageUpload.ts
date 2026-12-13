import type { StagedImage } from "@/lib/github-store";

export type StagedUpload = StagedImage & {
  /** 管理画面内ですぐプレビューするための data URL */
  dataUrl: string;
};

/**
 * ブラウザ上で画像を自動リサイズ（最大1400px・JPEG品質86%）し、
 * 安全な公開パス `/images/<folder>/<slug>-<ts>.jpg` と base64 を返します。
 */
export async function prepareImageUpload(
  file: File,
  folder: "members" | "news" | "history" | "events" | "recruit" | "hero",
  prefix = "photo",
): Promise<StagedUpload> {
  const safePrefix =
    prefix
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 24) || "photo";

  const stamp = Date.now().toString(36);
  const uniq = Math.random().toString(36).slice(2, 6);
  const publicPath = `/images/${folder}/${safePrefix}-${stamp}-${uniq}.jpg`;

  const bitmap = await createImageBitmap(file).catch(async () => {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new window.Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error("画像の読み込みに失敗しました。"));
        el.src = url;
      });
      return img;
    } finally {
      URL.revokeObjectURL(url);
    }
  });

  const srcW = "width" in bitmap ? bitmap.width : 1200;
  const srcH = "height" in bitmap ? bitmap.height : 900;
  const maxDim = 1360;
  const scale = Math.max(srcW, srcH) > maxDim ? maxDim / Math.max(srcW, srcH) : 1;
  const dstW = Math.max(1, Math.round(srcW * scale));
  const dstH = Math.max(1, Math.round(srcH * scale));

  const canvas = document.createElement("canvas");
  canvas.width = dstW;
  canvas.height = dstH;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("ブラウザの画像処理が利用できません。");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, dstW, dstH);
  ctx.drawImage(bitmap as CanvasImageSource, 0, 0, dstW, dstH);

  if ("close" in bitmap && typeof bitmap.close === "function") {
    bitmap.close();
  }

  const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
  const base64 = dataUrl.replace(/^data:image\/jpeg;base64,/, "");

  return { publicPath, base64, dataUrl };
}

/** ステージ中のプレビューURLがあればそれを返し、なければ通常のURLを返す */
export function resolvePreviewSrc(
  src: string | undefined,
  stagedPreviews: Record<string, string>,
): string | undefined {
  if (!src) return undefined;
  return stagedPreviews[src] ?? src;
}
