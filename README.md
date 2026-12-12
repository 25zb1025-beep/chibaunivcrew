# 千葉大学体育会漕艇部 公式ホームページ（更新・引き継ぎマニュアル）

千葉大学体育会漕艇部（Chiba University Rowing Club）の公式サイトです。  
**パソコンに専用ソフトを入れなくても、この GitHub 画面（ブラウザ）だけで文章・戦績・部員・写真を更新できます。**

- **公開URL**: https://chibaunivcrew.vercel.app
- **ホスティング**: Vercel（Hobby 無料プラン）
- **構成**: Next.js (App Router) + Tailwind CSS + Lucide Icons

---

## 目次

1. [基本の更新手順（ブラウザだけで完結）](#1-基本の更新手順ブラウザだけで完結)
2. [写真のアップロード・差し替え方法](#2-写真のアップロード差し替え方法)
3. [よく使う更新テンプレート（コピペOK）](#3-よく使う更新テンプレートコピペok)
   - [① お知らせを追加する](#①-お知らせを追加する)
   - [② 大会戦績・主な実績を追加する](#②-大会戦績主な実績を追加する)
   - [③ 部員紹介・主将・部員数を更新する](#③-部員紹介主将部員数を更新する)
   - [④ 部の歴史（年表）を追加する](#④-部の歴史年表を追加する)
   - [⑤ 新歓Instagramのアカウント名・URLを翌年版に変える](#⑤-新歓instagramのアカウント名urlを翌年版に変える)
   - [⑥ 年間スケジュール・FAQ・新歓写真を編集する](#⑥-年間スケジュールfaq新歓写真を編集する)
4. [エラーが出たとき・元に戻す方法](#4-エラーが出たとき元に戻す方法)
5. [代交代・引き継ぎチェックリスト](#5-代交代引き継ぎチェックリスト)
6. [独自ドメイン（例：chibaunivcrew.com）に切り替える場合](#6-独自ドメイン例chibaunivcrewcomに切り替える場合)
7. [開発者向け（ローカルPCで編集・プレビューする場合）](#7-開発者向けローカルpcで編集プレビューする場合)

---

## 1. 基本の更新手順（ブラウザだけで完結）

このサイトの **文章・戦績・部員・お知らせ・歴史・スケジュール・FAQ はすべて `lib/data.ts` という1つのファイル** にまとまっています。

1. GitHub 上で **`lib/data.ts`** をクリックして開く
2. 画面右上にある **鉛筆アイコン（Edit this file）** をクリックする
3. 書き換えたい場所を探す（ブラウザの `Ctrl + F` / `⌘ + F` で「部員紹介」「お知らせ」などと検索すると早いです）
4. 内容を書き換えたら、右上の緑のボタン **「Commit changes...」** → ポップアップでもう一度 **「Commit changes」** を押す
5. Vercel の GitHub 自動連携がONになっていれば、**約1分後に自動で公式サイトに反映** されます！

> **最初の1回だけ確認（自動反映の設定）**  
> Vercel のプロジェクト設定（`Settings` → `Git`）で、この GitHub リポジトリ（`chibaunivcrew`）が **Connected** になっているか確認してください。接続されていれば、GitHub で保存するたびに自動で公開サイトも更新されます。

---

## 2. 写真のアップロード・差し替え方法

写真はすべて **`public/images/`** フォルダの中に入っています。

| フォルダ | 用途 |
| --- | --- |
| `public/images/members/` | 部員紹介の顔写真（例：`kurosaki.jpg`） |
| `public/images/events/` | 年間スケジュール各イベントの写真（イベントごとにフォルダ分け） |
| `public/images/history/` | 部の歴史ページに載せる年代別の写真 |
| `public/images/recruit/` | 入部・見学ページ（`/recruit`）の3枚の写真 |
| `public/images/logo.png` | 部章（カラー） |
| `public/images/logo-mono.png` | 部章（背景透かし用モノクロ） |

### ブラウザから写真を追加する手順
1. GitHub で入れたいフォルダ（例：`public/images/members/`）を開く
2. 右上の **「Add file」 → 「Upload files」** をクリック
3. パソコンやスマホから写真（`.jpg` または `.png`）をドラッグ＆ドロップ
   - **ファイル名は半角英数字とハイフン** にしてください（例：`tanaka-taro.jpg`）。日本語ファイル名は表示トラブルの原因になります。
   - **容量の目安**：1枚あたり 500KB〜1MB 以下に縮小しておくと表示が速くなります。
4. 下の **「Commit changes」** を押して保存
5. 次に `lib/data.ts` を開き、対応する項目の `src` に `"/images/members/tanaka-taro.jpg"` のように書く（**先頭の `public` は書きません！**）

---

## 3. よく使う更新テンプレート（コピペOK）

> **編集するときの3つのルール**
> - 文字を囲む **`"`（ダブルクォーテーション）** と行末の **`,`（カンマ）** は消さない
> - 迷ったら **既存のデータ1つ分を丸ごとコピーして書き換える** のが一番安全
> - 万が一ミスしても本番サイトは壊れません（前の正常な画面がそのまま表示されます）

---

### ① お知らせを追加する

`lib/data.ts` 内の `export const news: NewsArticle[] = [` の **先頭（`[` のすぐ下）** に以下をコピペして書き換えます。

```ts
  {
    id: "intercollege-2027-results", // URLになるID（半角英数字とハイフン・重複不可）
    title: "第54回全日本大学ローイング選手権大会（インカレ）結果報告",
    date: "2027-09-10", // YYYY-MM-DD（新しい順に自動整列されます）
    category: "大会", // "大会" | "新歓" | "活動報告" | "ご支援" の4種類から選ぶ
    excerpt:
      "一覧カードに表示される1〜2行の要約文をここに書きます。",
    image: {
      src: "/images/events/intercollege/01.jpg", // 記事のアイキャッチ写真
      alt: "写真の説明",
    },
    body: [
      { type: "p", text: "本文の1段落目をここに書きます。" },
      { type: "h2", text: "小見出し（必要なとき）" },
      {
        type: "table",
        head: ["種目", "クルー", "結果"],
        rows: [
          ["男子シングルスカル", "氏名", "Final A 1着（7:10.00）"],
        ],
      },
      { type: "p", text: "OB・OGの皆さま、温かいご声援ありがとうございました。" },
    ],
  },
```

---

### ② 大会戦績・主な実績を追加する

#### 年度別の大会結果（`/results` のタブ）
`lib/data.ts` の `export const seasonResults: SeasonResults[] = [` の先頭に新しい年度を追加します（タブも自動で増えます）。

```ts
  {
    year: 2027,
    competitions: [
      {
        name: "第54回全日本大学ローイング選手権大会（インカレ）",
        date: "9/1〜9/5",
        venue: "戸田ボートコース",
        entries: [
          {
            event: "男子エイト",
            crew: "氏名1／氏名2／...",
            result: "Final A 3着",
            time: "6:05.00",
            highlight: true, // 目立たせたい好成績のとき true
          },
        ],
      },
    ],
  },
```

#### 主な実績ハイライト（トップページ＆`/results` 上部）
特に大きな実績（優勝・準優勝・入賞など）は `export const highlights: Highlight[] = [` の先頭に追加します。  
`rank` は `"gold"`（金）／`"silver"`（銀）／`"bronze"`（銅）／`"prize"`（入賞）から選べます。

---

### ③ 部員紹介・主将・部員数を更新する

#### 部員数・主将名（トップページ・部についてページに反映）
`lib/data.ts` の `export const clubProfile = {` の中を書き換えます：

```ts
export const clubProfile = {
  members: 16,          // ← 部員数を変更
  captain: "黒崎遼大",   // ← 主将名を変更
  ...
```

#### 部員一覧（`/about` のカード＆詳細モーダル）
`lib/data.ts` の `export const members: Member[] = [` を編集します。

```ts
  {
    name: "千葉 太郎",
    kana: "ちば たろう",
    role: "部員",         // 幹部は "主将" / "副代表" / "主務" / "会計" など
    officer: false,       // 幹部（臙脂バッジで強調）にしたい人だけ true
    grade: "1年",         // "1年" | "2年" | "3年" | "4年"
    faculty: "工学部",
    department: "工学部 総合工学科 機械工学コース",
    highSchool: "県立千葉高校",
    sportsHistory: "サッカー部（高校）", // なければこの行ごと削除OK
    hobbies: "食べ歩き",                // なければこの行ごと削除OK
    bio: "大学からボートを始めました！\nインカレ目指して頑張ります！", // \n で改行できます
    image: {
      src: "/images/members/chiba-taro.jpg",
      alt: "千葉 太郎",
      position: "50% 30%", // カード内で顔が切れるときに調整（横% 縦%：縦を小さくすると上寄り）
    },
  },
```

- **卒業した先輩を消す**：その人の `{ ... },` を丸ごと削除します。
- **学年を上げる**：毎年4月に `grade` を `"1年"` → `"2年"` のように書き換えます。

---

### ④ 部の歴史（年表）を追加する

`lib/data.ts` の `export const history: HistoryItem[] = [` の末尾に追加します（`year` の数字順に自動で並びます）。

```ts
  {
    year: 2027,
    chapter: "ch6", // 現代は "ch6"（第6章）を指定
    title: "単独エイトでインカレ出漕",
    description: "年表に表示される説明文をここに書きます。",
    details: "「当時のエピソードを読む」を押したときに開く詳しい説明（省略可）。",
    major: true, // 大きな節目として常時フル表示するなら true。クリック展開にするならこの行を消す
    image: {
      src: "/images/history/2027.jpg",
      alt: "写真の説明",
      caption: "写真の下に表示するキャプション",
    },
  },
```

---

### ⑤ 新歓Instagramのアカウント名・URLを翌年版に変える

毎年春に新歓アカウント（例：`@chibarowing_shinkan2027`）が変わったときは、`lib/data.ts` の `site.instagram.shinkan` を書き換えるだけで、**トップ・入部ページ・お問い合わせ・フッターのすべてのボタンが一括で更新**されます。

```ts
    shinkan: {
      handle: "@chibarowing_shinkan2027",
      url: "https://www.instagram.com/chibarowing_shinkan2027",
    },
```

※あわせて `news` 内の「新歓・ボート体験会のご案内」本文に書かれたアカウント名も更新しておくと完璧です。

---

### ⑥ 年間スケジュール・FAQ・新歓写真を編集する

すべて `lib/data.ts` の中にあります：
- **トップ画面の背景スライドショー**：`site.hero.slides`
- **年間スケジュール**：`schedule`（`photos` の先頭番号がカード表紙になります）
- **入部・見学ページ（`/recruit`）の3枚写真**：`recruitPhotos`
- **よくある質問（FAQ）**：`faqs`
- **Giving Campaign / 単独エイト復活プロジェクトの案内**：`support`

---

## 4. エラーが出たとき・元に戻す方法

万が一 `lib/data.ts` のカンマ忘れ等でビルドが失敗しても、**今公開されているサイトは消えず、前の正常な状態のまま表示され続けます。**

### 確認と戻し方
1. Vercel の管理画面（**Deployments** タブ）を開くと、赤い `Error` の箇所に「何行目が間違っているか」が表示されます。
2. 原因が分からない場合は、GitHub の `lib/data.ts` 画面で右上 **「History（履歴）」** を開き、1つ前の正常だったバージョンの中身をコピーして貼り直して **Commit changes** すれば、1分で元に戻ります。

---

## 5. 代交代・引き継ぎチェックリスト

毎年、主務・広報担当が代交代するときは以下を引き継いでください。

- [ ] **GitHub アカウント**（リポジトリ管理権限・ログイン情報）
  - ※個人のGitHubで作っている場合、部活共用のGitHubアカウントを作成し、Settings → **Transfer ownership** でリポジトリを移管しておくと卒業後も安全です。
- [ ] **Vercel アカウント**（Hobby無料プラン・`chibaunivcrew` プロジェクト）
  - ※個人アカウントのままではなく、部活の共用メールアドレス等で管理するのがおすすめです。
- [ ] **Google Search Console**（検索順位・サイトマップ管理：`https://search.google.com/search-console`）
  - ※設定 →「ユーザーと権限」から次の担当者のGoogleアカウントを「オーナー」として追加できます。
- [ ] **新歓シーズンの更新**（4月：部員の学年繰り上げ、卒業生削除、新歓Instagram URL更新）
- [ ] **新入部員追加**（6月頃：名簿・写真・プロフィール追加、部員数更新）
- [ ] **インカレ・新人戦後の更新**（9月・11月：戦績追加、結果報告のお知らせ投稿）

---

## 6. 独自ドメイン（例：`chibaunivcrew.com`）に切り替える場合

このサイトは **コード変更ゼロで独自ドメインに切り替えられる設計**（[lib/site-url.ts](lib/site-url.ts)）になっています。

1. Vercel の `chibaunivcrew` プロジェクト画面 → **Settings → Domains** を開く
2. 希望のドメイン（例：`chibaunivcrew.com`）を購入（年額約1,800円〜）、または外部レジストラ（Cloudflare Registrar / お名前.com 等）で購入してDNSレコードを設定
3. 接続が完了すると HTTPS 化され、OGP画像やサイトマップも自動で独自ドメインに切り替わります
4. 最後に Google Search Console に新しい独自ドメインを登録し、`sitemap.xml` を再送信すれば完了です

---

## 7. 開発者向け（ローカルPCで編集・プレビューする場合）

デザイン変更など大きな改修をする場合は、Node.js (v20 / v22 LTS) を入れたPCで以下を実行します：

```bash
git clone https://github.com/25zb1025-beep/chibaunivcrew.git
cd chibaunivcrew
npm install
npm run dev
```

ブラウザで `http://localhost:3000` を開いて確認し、`npm run build` が通ることを確認してから `git push origin main` で本番反映します。

### ページ構成一覧

| パス | 内容 |
| --- | --- |
| `/` | ホーム（ヒーロー・最新お知らせ・主な実績・部紹介・支援・公式SNS） |
| `/about` | 部について（概要・部章の3つの言葉・年間スケジュール・部員紹介） |
| `/history` | 千葉大学漕艇部の歴史（1924年〜の年表・アーカイブ写真ギャラリー） |
| `/results` | 戦績（主な実績ハイライト・年度別タブ切り替え） |
| `/news` | お知らせ一覧（カテゴリフィルタ付き） |
| `/news/[id]` | お知らせ詳細 |
| `/recruit` | 入部・見学（新歓写真・魅力・見学の流れ・申し込み案内・FAQ） |
| `/contact` | お問い合わせ（用途別案内・メールコピー・Instagram・松戸艇庫アクセス） |
