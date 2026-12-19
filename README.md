# React × Rails CRUD App

**English** | [日本語](README.ja.md)

![Screenshot](docs/screenshot.png)

A CRUD app for posts (title, body and image) with a React (TypeScript) frontend and a Rails API-mode backend.
Anyone can read and search the posts. Users who sign up can write posts, and edit or delete their own.
The frontend and backend live together in this repository under `frontend/` and `backend/`.

## Features

- Create, edit and delete posts with an image, with a preview before saving
- Sign-up and login, with each post tied to its author
- Predictive search with keyboard and Japanese input (IME) support
- Pagination, with the search and the page kept in the URL
- Animated, responsive design that respects the reduced motion setting

## Screenshots

<table>
  <tr>
    <th>Top page</th>
    <th>Login / Sign-up</th>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="docs/top-page.png" alt="Top page"></td>
    <td width="50%" valign="top">
      <img src="docs/login.png" alt="Login"><br><br>
      <img src="docs/signup.png" alt="Sign-up">
    </td>
  </tr>
</table>

## Stack

| | Stack |
|---|---|
| frontend | React 19 / React Router 8 / TypeScript 7 / Vite 8 / axios / lottie-web / Vitest / oxlint |
| backend | Rails 8.1 (API mode) / Ruby 4.0 / SQLite / Active Storage / bcrypt / rack-cors |
| CI | GitHub Actions / Dependabot |

## API (backend)

| Method | Path | Description |
|---|---|---|
| GET | `/api/posts?q=&page=` | Search and list posts, 9 a page |
| GET | `/api/posts/suggestions?q=` | Titles for the predictive search |
| GET | `/api/posts/{id}` | Get a post |
| POST | `/api/posts` | Create a post (login) |
| PATCH / PUT | `/api/posts/{id}` | Update your own post (login) |
| DELETE | `/api/posts/{id}` | Delete your own post (login) |
| POST | `/api/registration` | Sign up |
| GET | `/api/session` | The logged-in user, or `null` |
| POST | `/api/session` | Log in |
| DELETE | `/api/session` | Log out |
| GET | `/api/images/...` | Image of a post (use `image_url` from the JSON) |

Failed requests return `{ "errors": ["..."] }`.

## Getting started

You need Ruby 4.0.10 (see `backend/.ruby-version`) and Node.js 22.22.2+, 24.15+ or 26+.

```bash
# backend (http://localhost:5001)
cd backend
cp .env.example .env
bundle install
bin/rails db:prepare   # a new database also gets sample posts and a demo user (see db/seeds.rb)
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
| | `SECRET_KEY_BASE` | Signs the login cookies and image URLs (`bin/rails secret`). Optional in development |
| | `RAILS_MAX_THREADS` | Threads per Puma worker |
| `frontend/.env` | `VITE_API_BASE_URL` | Origin of the API. It is public: never put secrets in `VITE_` variables |

In production the backend does not read `.env`. Set `APP_BASE_URL`, `FRONTEND_ORIGINS` and `SECRET_KEY_BASE` as real environment variables.

Serve the API and the frontend from the same site (for example `api.example.com` and `app.example.com`). Otherwise browsers do not send the login cookie.

## Security

- Passwords are hashed with bcrypt. The login cookie is signed, `HttpOnly` and `SameSite=Lax`, and ends after 30 days or on logout
- Only the author can edit or delete a post, and writes from other origins are refused
- Uploads: PNG, JPEG, WebP and GIF up to 5 MB, checked by file content rather than by name
- Rate limits per IP address: 300 reads, 120 search suggestions and 30 writes a minute, 10 logins in 3 minutes, 10 sign-ups an hour
- CORS and the `Host` header are limited to the configured values, and production uses HTTPS only
- Security headers on the API, and a Content-Security-Policy in the built frontend
- Unused Rails endpoints, such as anonymous direct uploads, are turned off

Email addresses are not verified and there is no password reset yet, because the app does not send email. Posts written before accounts existed have no author, and nobody can edit them in the app.
When you host the frontend, also send `Content-Security-Policy: frame-ancestors 'none'` as a response header, because a `<meta>` tag cannot set it.

## Checks

GitHub Actions runs all of these on every push and once a week. Dependabot suggests dependency updates every week.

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
