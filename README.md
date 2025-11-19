## Rental Marketplace – Secure Coding Project

This repo contains a secure peer-to-peer rental marketplace built with **React (client)** and **Express + MongoDB (server)**. The app is designed to satisfy ELE201 secure coding requirements and runs both locally and on Render using environment variables.

---

### 1. Prerequisites

- Node.js 18+
- MongoDB instance (local or hosted)
- Gmail account + app password (for OTP emails)

Clone the repo, then install dependencies inside both workspaces:

```bash
cd client && npm install
cd ../server && npm install
```

---

### 2. Environment Variables

#### Server (`server/.env`)

Duplicate `server/.env.example` → `server/.env`, then set:

| Key | Description |
| --- | --- |
| `PORT` | API port (default 5000). |
| `MONGO_URI` | Mongo connection URI. |
| `JWT_SECRET` | Long random string for signing cookies. |
| `CLIENT_ORIGIN` | Frontend URL (http://localhost:5173 during dev). |
| `GMAIL_USER` / `GMAIL_PASS` | Gmail + app password for OTP emails. |
| `DATA_ENCRYPTION_KEY` | 64 hex chars (32 bytes) for AES-256-GCM. |
| `FORCE_HTTPS` | `false` locally, `true` in production (Render). |
| `LOG_LEVEL` | `info`, `warn`, etc. |

> Render automatically injects these via dashboard or `render.yaml`. Keep secrets out of git.

#### Client (`client/.env`)

Duplicate `client/.env.example` → `client/.env` and set:

```
VITE_API_URL=http://localhost:5000/api
```

For Render, set `VITE_API_URL` to the deployed API URL (e.g., `https://rental-server.onrender.com/api`). The client build automatically picks it up via `import.meta.env.VITE_API_URL`.

---

### 3. Running Locally

Start the API (reads `server/.env`):

```bash
cd server
npm run dev
```

Start the Vite dev server:

```bash
cd ../client
npm run dev
```

Visit `http://localhost:5173`. Calls will proxy to `VITE_API_URL`.

---

### 4. Deploying to Render

This repo includes `render.yaml` so you can use a Render Blueprint:

1. Push the repo to GitHub/GitLab (without `.env` files).
2. In Render → “Blueprints”, point to this repo.
3. Add the environment variables noted above for both services (`rental-server`, `rental-client`).
4. Deploy; Render sets `VITE_API_URL` for the static client to the server URL automatically.

---

### 5. Helpful Commands

| Location | Command | Purpose |
| --- | --- | --- |
| `server/` | `npm run dev` | Express API with Nodemon. |
| `server/` | `npm run start` | Production start (used by Render). |
| `client/` | `npm run dev` | Vite dev server. |
| `client/` | `npm run build` | Production build (outputs `dist/`). |

---

### 6. Notes

- Never commit `.env` files. Use `.env.example` + README to document required keys.
- When changing API URLs, update only the environment variable; `client/src/api.js` trims trailing slashes and works in any environment.
- For HTTPS locally, run the server behind a proxy (e.g., ngrok) and set `FORCE_HTTPS=true`.

Happy hacking!***
