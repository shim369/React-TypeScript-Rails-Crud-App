# React × Rails CRUD App

React(TypeScript)のフロントエンドと、Rails の API モードで作った投稿の CRUD アプリです。
1つのリポジトリに `frontend/` と `backend/` を置いています。

| | 技術 |
|---|---|
| frontend | React 18 / React Router 6 / TypeScript / Create React App / axios |
| backend | Rails 7.1(API モード)/ Ruby 3.2 / SQLite / rack-cors |

## API(backend)

| メソッド | パス | 内容 |
|---|---|---|
| GET | `/api/posts` | 一覧 |
| GET | `/api/posts/{id}` | 1件取得 |
| POST | `/api/posts` | 作成 |
| PATCH / PUT | `/api/posts/{id}` | 更新 |
| DELETE | `/api/posts/{id}` | 削除 |

## 起動方法

```bash
# backend(http://127.0.0.1:5000)
cd backend
bundle install
bin/rails db:migrate
bin/rails server -p 5000

# frontend(http://localhost:3000)
cd frontend
npm install
npm start
```

## 履歴について

もとは `-Frontend` / `-Backend` の別リポジトリを submodule でまとめていました。
`git subtree` で取り込んでいるため、分かれていた期間のコミット履歴もこのリポジトリに残っています。
