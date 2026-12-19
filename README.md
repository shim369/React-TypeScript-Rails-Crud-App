# React × Rails CRUD App

**English** | [日本語](README.ja.md)

![Screenshot](docs/screenshot.png)

A CRUD app for posts (title, body and image) with a React (TypeScript) frontend and a Rails API-mode backend.
The frontend and backend live together in this repository under `frontend/` and `backend/`.

| | Stack |
|---|---|
| frontend | React 19 / React Router 8 / TypeScript 7 / Vite 8 / axios / lottie-web / Vitest / oxlint |
| backend | Rails 8.1 (API mode) / Ruby 4.0 / SQLite / Active Storage / rack-cors |

## API (backend)

| Method | Path | Description |
|---|---|---|
| GET | `/api/posts` | List posts |
| GET | `/api/posts/{id}` | Get a post |
| POST | `/api/posts` | Create a post |
| PATCH / PUT | `/api/posts/{id}` | Update a post |
| DELETE | `/api/posts/{id}` | Delete a post |
| GET | `/api/images/...` | Image of a post (use `image_url` from the JSON) |

Failed requests return `{ "errors": ["..."] }`.

## Getting started

You need Ruby 4.0.10 (see `backend/.ruby-version`) and Node.js 22.22+ or 24.15+.

```bash
# backend (http://127.0.0.1:5001)
cd backend
cp .env.example .env
bundle install
bin/rails db:prepare
bin/rails db:seed   # optional sample posts
bin/rails server

# frontend (http://localhost:3000)
cd frontend
cp .env.example .env
npm install
npm run dev
```

## Environment variables

`.env` is ignored by Git. Copy `.env.example` in each folder and adjust it.

| File | Variable | Description |
|---|---|---|
| `backend/.env` | `PORT` | Port of the API (5001, because macOS uses 5000 for AirPlay) |
| | `APP_BASE_URL` | Public URL of the API, used for image URLs |
| | `FRONTEND_ORIGINS` | Origins allowed by CORS, separated by commas |
| | `SECRET_KEY_BASE` | Signs the image URLs (`bin/rails secret`) |
| | `RAILS_MAX_THREADS` | Threads per Puma worker |
| `frontend/.env` | `VITE_API_BASE_URL` | Origin of the API. It is public: never put secrets in `VITE_` variables |

In production the backend does not read `.env`. Set `APP_BASE_URL`, `FRONTEND_ORIGINS` and `SECRET_KEY_BASE` as real environment variables.

## Security

- Uploads: PNG, JPEG, WebP and GIF up to 5 MB, checked by file content rather than by name
- Rate limits per IP address: 300 reads and 30 writes a minute
- CORS and the `Host` header are limited to the configured values, and production uses HTTPS only
- Security headers on the API, and a Content-Security-Policy in the built frontend
- Unused Rails endpoints, such as anonymous direct uploads, are turned off

**There is no login: anyone who can reach the API can create, edit and delete posts.** Add authentication before you publish it.
When you host the frontend, also send `Content-Security-Policy: frame-ancestors 'none'` as a response header, because a `<meta>` tag cannot set it.

## Checks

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

## History

This project started as separate `-Frontend` / `-Backend` repositories tied together with git submodules.
They were merged with `git subtree`, so the commit history from that period is preserved here.
