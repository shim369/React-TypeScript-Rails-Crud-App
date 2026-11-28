# React × Rails CRUD App

**English** | [日本語](README.ja.md)

![Screenshot](docs/screenshot.png)

A CRUD app for posts (title, body and image) with a React (TypeScript) frontend and a Rails API-mode backend.
The frontend and backend live together in this repository under `frontend/` and `backend/`.

| | Stack |
|---|---|
| frontend | React 18 / React Router 6 / TypeScript / Create React App / React Bootstrap / axios |
| backend | Rails 7.1 (API mode) / Ruby 3.2 / SQLite / Active Storage / rack-cors |

## API (backend)

| Method | Path | Description |
|---|---|---|
| GET | `/api/posts` | List posts |
| GET | `/api/posts/{id}` | Get a post |
| POST | `/api/posts` | Create a post |
| PATCH / PUT | `/api/posts/{id}` | Update a post |
| DELETE | `/api/posts/{id}` | Delete a post |

## Getting started

Image processing uses libvips (`brew install vips` on macOS).

```bash
# backend (http://127.0.0.1:5000)
cd backend
bundle install
bin/rails db:migrate
bin/rails server -p 5000

# frontend (http://localhost:3000)
cd frontend
npm install
npm start
```

On macOS, port 5000 may be taken by the AirPlay Receiver. Turn it off in System Settings if the backend fails to start.

## History

This project started as separate `-Frontend` / `-Backend` repositories tied together with git submodules.
They were merged with `git subtree`, so the commit history from that period is preserved here.
