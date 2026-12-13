import fs from "fs/promises";
import path from "path";
import { getConfiguredTranslationProvider } from "@/lib/auto-translate-en";
import type { SiteData } from "@/lib/data";
import { validateUploadedImageBinary } from "@/lib/security";

export type StagedImage = {
  /** 例: "/images/members/new-member.jpg"（先頭に /images/ を必須とする） */
  publicPath: string;
  /** base64文字列（data:... プレフィックスなし） */
  base64: string;
};

export type PublishResult = {
  mode: "github" | "local";
  commitSha?: string;
  commitUrl?: string;
  deployHookTriggered?: boolean;
  uploadedCount: number;
  englishSynced: boolean;
};

const DATA_FILE_REL = "content/site-data.json";
const DATA_EN_FILE_REL = "content/site-data-en.json";
const DEFAULT_REPO = "25zb1025-beep/chibaunivcrew";
const DEFAULT_BRANCH = "main";

export function getStoreStatus() {
  const token = process.env.GITHUB_TOKEN?.trim();
  const repo = process.env.GITHUB_REPO?.trim() || DEFAULT_REPO;
  const branch = process.env.GITHUB_BRANCH?.trim() || DEFAULT_BRANCH;
  const hasDeployHook = Boolean(process.env.VERCEL_DEPLOY_HOOK_URL?.trim());
  const isProd = process.env.NODE_ENV === "production";

  return {
    mode: token ? ("github" as const) : isProd ? ("unconfigured" as const) : ("local" as const),
    repo,
    branch,
    hasDeployHook,
    canPublish: Boolean(token) || !isProd,
    translationProvider: getConfiguredTranslationProvider(),
  };
}

function githubHeaders(token: string) {
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "Content-Type": "application/json",
    "User-Agent": "chibaunivcrew-admin",
  };
}

function validateImagePublicPath(publicPath: string): string {
  if (!publicPath.startsWith("/images/")) {
    throw new Error(`画像パスは /images/ で始まる必要があります: ${publicPath}`);
  }
  const normalized = path.posix.normalize(publicPath);
  if (!normalized.startsWith("/images/") || normalized.includes("..")) {
    throw new Error(`不正な画像パスです: ${publicPath}`);
  }
  if (!/\.(jpg|jpeg|png|webp)$/i.test(normalized)) {
    throw new Error(`対応していない画像形式です: ${publicPath}`);
  }
  return normalized;
}

async function loadJsonFileFromRepoOrLocal<T>(relPath: string): Promise<{
  data: T;
  source: "github" | "local";
}> {
  const token = process.env.GITHUB_TOKEN?.trim();
  const repo = process.env.GITHUB_REPO?.trim() || DEFAULT_REPO;
  const branch = process.env.GITHUB_BRANCH?.trim() || DEFAULT_BRANCH;

  if (token) {
    const res = await fetch(
      `https://api.github.com/repos/${repo}/contents/${relPath}?ref=${encodeURIComponent(branch)}`,
      {
        headers: githubHeaders(token),
        cache: "no-store",
      },
    );
    if (res.ok) {
      const json = (await res.json()) as { content?: string; encoding?: string };
      if (json.content) {
        const raw = Buffer.from(json.content.replace(/\n/g, ""), "base64").toString("utf8");
        return { data: JSON.parse(raw) as T, source: "github" };
      }
    }
  }

  const localPath = path.join(process.cwd(), relPath);
  const raw = await fs.readFile(localPath, "utf8");
  return { data: JSON.parse(raw) as T, source: "local" };
}

/**
 * 最新の site-data.json を取得します。
 * 本番（GITHUB_TOKEN設定時）は GitHub の最新コミットから直接読み込むため、
 * 再ビルド完了前でも保存直後の最新データが表示されます。
 */
export async function loadLatestSiteData(): Promise<{
  data: SiteData;
  source: "github" | "local";
}> {
  return loadJsonFileFromRepoOrLocal<SiteData>(DATA_FILE_REL);
}

/**
 * 最新の英語版 site-data-en.json を取得します（差分翻訳のベースとして使用）。
 */
export async function loadLatestEnglishSiteData(): Promise<{
  data: SiteData;
  source: "github" | "local";
}> {
  return loadJsonFileFromRepoOrLocal<SiteData>(DATA_EN_FILE_REL);
}

/**
 * site-data.json・自動翻訳された site-data-en.json・新規アップロード画像を
 * 1回のコミットでまとめて公開します。
 */
export async function publishSiteChanges(
  siteData: SiteData,
  images: StagedImage[],
  commitMessage?: string,
  siteDataEn?: SiteData,
): Promise<PublishResult> {
  const cleanImages = images.map((img) => {
    const publicPath = validateImagePublicPath(img.publicPath);
    const base64 = img.base64.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, "").trim();
    validateUploadedImageBinary(publicPath, base64);
    return {
      publicPath,
      repoPath: `public${publicPath}`,
      base64,
    };
  });

  const serializedJson = JSON.stringify(siteData, null, 2) + "\n";
  const serializedEnJson = siteDataEn ? JSON.stringify(siteDataEn, null, 2) + "\n" : null;
  const message =
    commitMessage?.trim() ||
    `管理画面からサイト内容を更新 (${new Date().toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" })})`;

  const token = process.env.GITHUB_TOKEN?.trim();
  const repo = process.env.GITHUB_REPO?.trim() || DEFAULT_REPO;
  const branch = process.env.GITHUB_BRANCH?.trim() || DEFAULT_BRANCH;

  /* ローカル開発モード（GITHUB_TOKEN未設定） */
  if (!token) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "Vercel の環境変数 GITHUB_TOKEN が未設定のため保存できません。管理者に環境変数の設定を依頼してください。",
      );
    }
    const localJsonPath = path.join(process.cwd(), DATA_FILE_REL);
    await fs.writeFile(localJsonPath, serializedJson, "utf8");
    if (serializedEnJson) {
      const localEnPath = path.join(process.cwd(), DATA_EN_FILE_REL);
      await fs.writeFile(localEnPath, serializedEnJson, "utf8");
    }
    for (const img of cleanImages) {
      const dest = path.join(process.cwd(), img.repoPath);
      await fs.mkdir(path.dirname(dest), { recursive: true });
      await fs.writeFile(dest, Buffer.from(img.base64, "base64"));
    }
    return { mode: "local", uploadedCount: cleanImages.length, englishSynced: Boolean(serializedEnJson) };
  }

  const headers = githubHeaders(token);
  const apiBase = `https://api.github.com/repos/${repo}`;

  // 1. 現在のブランチ先端コミットを取得
  const refRes = await fetch(`${apiBase}/git/ref/heads/${encodeURIComponent(branch)}`, {
    headers,
    cache: "no-store",
  });
  if (!refRes.ok) {
    console.error("[github-store] ref fetch failed:", refRes.status, await refRes.text());
    throw new Error(`GitHub ブランチ情報の取得に失敗しました (${refRes.status})`);
  }
  const refJson = (await refRes.json()) as { object: { sha: string } };
  const headCommitSha = refJson.object.sha;

  // 2. 先端コミットのツリーSHAを取得
  const commitRes = await fetch(`${apiBase}/git/commits/${headCommitSha}`, {
    headers,
    cache: "no-store",
  });
  if (!commitRes.ok) {
    throw new Error(`GitHub コミット情報の取得に失敗しました (${commitRes.status})`);
  }
  const commitJson = (await commitRes.json()) as { tree: { sha: string } };
  const baseTreeSha = commitJson.tree.sha;

  // 3. site-data.json と各画像を Blob として作成
  const createBlob = async (content: string, encoding: "utf-8" | "base64") => {
    const res = await fetch(`${apiBase}/git/blobs`, {
      method: "POST",
      headers,
      body: JSON.stringify({ content, encoding }),
    });
    if (!res.ok) {
      console.error("[github-store] blob creation failed:", res.status, await res.text());
      throw new Error(`GitHub へのファイル保存に失敗しました (${res.status})`);
    }
    const blob = (await res.json()) as { sha: string };
    return blob.sha;
  };

  const treeEntries: { path: string; mode: "100644"; type: "blob"; sha: string }[] = [];
  const dataBlobSha = await createBlob(serializedJson, "utf-8");
  treeEntries.push({ path: DATA_FILE_REL, mode: "100644", type: "blob", sha: dataBlobSha });

  if (serializedEnJson) {
    const dataEnBlobSha = await createBlob(serializedEnJson, "utf-8");
    treeEntries.push({ path: DATA_EN_FILE_REL, mode: "100644", type: "blob", sha: dataEnBlobSha });
  }

  for (const img of cleanImages) {
    const imgSha = await createBlob(img.base64, "base64");
    treeEntries.push({ path: img.repoPath, mode: "100644", type: "blob", sha: imgSha });
  }

  // 4. 新しいツリーを作成
  const treeRes = await fetch(`${apiBase}/git/trees`, {
    method: "POST",
    headers,
    body: JSON.stringify({ base_tree: baseTreeSha, tree: treeEntries }),
  });
  if (!treeRes.ok) {
    console.error("[github-store] tree creation failed:", treeRes.status, await treeRes.text());
    throw new Error(`GitHub ツリー作成に失敗しました (${treeRes.status})`);
  }
  const newTree = (await treeRes.json()) as { sha: string };

  // 5. 新しいコミットを作成
  const newCommitRes = await fetch(`${apiBase}/git/commits`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      message,
      tree: newTree.sha,
      parents: [headCommitSha],
    }),
  });
  if (!newCommitRes.ok) {
    console.error("[github-store] commit creation failed:", newCommitRes.status, await newCommitRes.text());
    throw new Error(`GitHub コミット作成に失敗しました (${newCommitRes.status})`);
  }
  const newCommit = (await newCommitRes.json()) as { sha: string; html_url?: string };

  // 6. ブランチ先端を新コミットへ更新
  const updateRefRes = await fetch(`${apiBase}/git/refs/heads/${encodeURIComponent(branch)}`, {
    method: "PATCH",
    headers,
    body: JSON.stringify({ sha: newCommit.sha, force: false }),
  });
  if (!updateRefRes.ok) {
    console.error("[github-store] ref update failed:", updateRefRes.status, await updateRefRes.text());
    throw new Error(`GitHub ブランチ更新に失敗しました (${updateRefRes.status})`);
  }

  // 7. Vercel Deploy Hook が設定されていれば本番再ビルドを即トリガー
  let deployHookTriggered = false;
  const deployHookUrl = process.env.VERCEL_DEPLOY_HOOK_URL?.trim();
  if (deployHookUrl) {
    try {
      const hookRes = await fetch(deployHookUrl, { method: "POST" });
      deployHookTriggered = hookRes.ok;
    } catch {
      deployHookTriggered = false;
    }
  }

  return {
    mode: "github",
    commitSha: newCommit.sha,
    commitUrl: newCommit.html_url ?? `https://github.com/${repo}/commit/${newCommit.sha}`,
    deployHookTriggered,
    uploadedCount: cleanImages.length,
    englishSynced: Boolean(serializedEnJson),
  };
}
