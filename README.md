# 千葉大学体育会漕艇部 公式ホームページ

千葉大学体育会漕艇部（Chiba University Rowing Club）の公式サイトです。  
Next.js (App Router) + Tailwind CSS + Lucide Icons で構成されています。

## 開発サーバーの起動

```bash
npm install
npm run dev
```

ブラウザで `http://localhost:3000` を開くとプレビューできます。

本番ビルド・確認:

```bash
npm run build
npm run start
```

## コンテンツの更新方法

お知らせ記事・戦績・歴史年表・年間スケジュール・部員紹介・FAQ・連絡先などは、すべて **`lib/data.ts`** で一括管理しています。

- **お知らせを追加する**: `lib/data.ts` の `news` 配列に記事オブジェクトを追加します（`id` は URL `/news/[id]` になるため半角英数字とハイフンを使用）。
- **戦績を追加する**: `seasonResults` に年度や大会を追加します。ハイライトに表示したい実績は `highlights` に追加します。
- **歴史を追記する**: `history` に `{ year, title, description }` を追加すると年代順に自動整列されます。
- **年間スケジュール・部員・FAQを編集する**: それぞれ `schedule`、`members`、`faqs` を編集します。

## 写真の差し替え方法

1. 画像ファイルを `public/images/` に配置します（例: `public/images/hero.jpg`）。
2. `lib/data.ts` または各ページの `image` 項目に `src: "/images/hero.jpg"` を指定します。
   - `src` が未指定の枠には、推奨アスペクト比と入れるべき写真の説明付きプレースホルダーが表示されます。
   - 部章ロゴは `public/images/logo.png`（カラー）と `public/images/logo-mono.png`（モノクロ透かし）を使用しています。

## ページ構成

| パス | 内容 |
|---|---|
| `/` | ホーム（ヒーロー・最新ニュース・主な実績・部紹介・支援・公式SNS） |
| `/about` | 部について（概要・部章の3つの言葉・年間スケジュール・部員紹介） |
| `/history` | 千葉大学漕艇部の歴史（1924年〜の年表） |
| `/results` | 戦績（主な実績ハイライト・年度別タブ切り替え） |
| `/news` | お知らせ一覧（カテゴリフィルタ付き） |
| `/news/[id]` | お知らせ詳細 |
| `/recruit` | 入部・見学（メッセージ・流れ・申し込み方法・FAQ） |
| `/contact` | お問い合わせ（用途別案内・メール・Instagram・松戸艇庫アクセス） |
