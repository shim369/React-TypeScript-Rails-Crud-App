# React × Rails CRUD App

[English](README.md) | **日本語**

![スクリーンショット](docs/screenshot.png)

React(TypeScript)のフロントエンドと、Rails の API モードで作った投稿(タイトル・本文・画像)の CRUD アプリです。
1つのリポジトリに `frontend/` と `backend/` を置いています。

| | 技術 |
|---|---|
| frontend | React 19 / React Router 8 / TypeScript 7 / Vite 8 / axios / lottie-web / Vitest / oxlint |
| backend | Rails 8.1(API モード)/ Ruby 4.0 / SQLite / Active Storage / rack-cors |

## API(backend)

| メソッド | パス | 内容 |
|---|---|---|
| GET | `/api/posts` | 一覧 |
| GET | `/api/posts/{id}` | 1件取得 |
| POST | `/api/posts` | 作成 |
| PATCH / PUT | `/api/posts/{id}` | 更新 |
| DELETE | `/api/posts/{id}` | 削除 |
| GET | `/api/images/...` | 投稿の画像(JSON の `image_url` を使う) |

失敗した時は `{ "errors": ["..."] }` を返します。

## 起動方法

Ruby 4.0.10(`backend/.ruby-version`)と、Node.js 22.22 以上または 24.15 以上が必要です。

```bash
# backend(http://127.0.0.1:5001)
cd backend
cp .env.example .env
bundle install
bin/rails db:prepare
bin/rails db:seed   # サンプル投稿(任意)
bin/rails server

# frontend(http://localhost:3000)
cd frontend
cp .env.example .env
npm install
npm run dev
```

## 環境変数

`.env` は Git の管理外です。それぞれのフォルダの `.env.example` をコピーして使います。

| ファイル | 変数 | 内容 |
|---|---|---|
| `backend/.env` | `PORT` | API のポート(macOS の AirPlay が 5000 を使うため 5001) |
| | `APP_BASE_URL` | API の公開 URL。画像の URL に使う |
| | `FRONTEND_ORIGINS` | CORS で許可するオリジン(カンマ区切り) |
| | `SECRET_KEY_BASE` | 画像 URL の署名に使う(`bin/rails secret` で作る) |
| | `RAILS_MAX_THREADS` | Puma のワーカーごとのスレッド数 |
| `frontend/.env` | `VITE_API_BASE_URL` | API のオリジン。`VITE_` の値は公開されるので、秘密の値は書かない |

本番の backend は `.env` を読みません。`APP_BASE_URL`・`FRONTEND_ORIGINS`・`SECRET_KEY_BASE` を実際の環境変数として設定してください。

## セキュリティ

- アップロードは 5 MB までの PNG・JPEG・WebP・GIF のみ。ファイル名ではなく中身で判定
- IP アドレスごとのレート制限(1分に読み取り 300 回、書き込み 30 回)
- CORS と `Host` ヘッダーは設定した値だけを許可し、本番は HTTPS のみ
- API にセキュリティヘッダー、ビルドした frontend に Content-Security-Policy を設定
- 匿名の直接アップロードなど、使わない Rails のエンドポイントを停止

**ログイン機能はありません。API に接続できる人は誰でも投稿の作成・編集・削除ができます。** 公開する前に認証を追加してください。
frontend を公開する時は、`Content-Security-Policy: frame-ancestors 'none'` をレスポンスヘッダーでも送ってください(`<meta>` タグでは指定できないため)。

## チェック

```bash
# backend
bin/rails test
bin/brakeman
bin/bundler-audit check --update

# frontend
npm test
npm run lint
npm run build
npm audit
```

## 履歴について

もとは `-Frontend` / `-Backend` の別リポジトリを submodule でまとめていました。
`git subtree` で取り込んでいるため、分かれていた期間のコミット履歴もこのリポジトリに残っています。
