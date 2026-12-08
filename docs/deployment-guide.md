# LINKORA: Deployment & Production Operations Guide

LINKORA is architected as a high-performance, real-time social communication platform designed for frictionless multi-user scaling. This guide provides step-by-step instructions for running the complete stack via Docker Compose locally and deploying to production cloud environments (Vercel + Managed Backend Container).

---

## Architecture Overview

```
                        [ Client Web Browsers ]
                                   │
              ┌────────────────────┴────────────────────┐
              ▼                                         ▼
      [ Vercel CDN ]                           [ Cloud Load Balancer ]
   (Frontend React / SPA)                   (Port 5000 / HTTPS / WSS)
              │                                         │
              └───────── HTTPS / WSS API Requests ──────┘
                                   │
                                   ▼
                   [ LINKORA Persistent Backend ]
                   (Node.js / Express / Socket.IO)
                     ├── S3 Storage / MinIO / R2
                     │     (Media & Attachments)
                     │
         ┌───────────┴───────────┐
         ▼                       ▼
 [ Managed PostgreSQL ]    [ Redis Cluster ]
  (Relational Ledger &      (Presence, Caching &
   Persistent State)         Socket.IO Adapter)
```

---

## 1. Local Docker Compose Deployment

The fastest way to spin up the entire LINKORA ecosystem (PostgreSQL 16, Redis 7, Backend API, and Frontend Dev) is using `docker compose`.

### Prerequisites
- Docker Engine 24.0+ and Docker Compose v2.0+
- At least 2GB of available RAM

### Configuration
1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```
2. Verify or customize the default port and secret bindings in `.env`:
   - `PORT=5000`
   - `DATABASE_URL=postgresql://linkora_user:linkora_secret_password_2026@postgres:5432/linkora_db?schema=public`
   - `REDIS_URL=redis://redis:6379`
   - `ENABLE_REDIS=true`
   - `JWT_SECRET=production_super_secret_jwt_key_at_least_32_characters_long`
   - `JWT_REFRESH_SECRET=production_super_secret_refresh_key_at_least_32_characters`

### Execution
Run the unified build command:
```bash
docker compose up --build -d
```

### Services Started
| Service | Internal Port | Host Port | Purpose |
|---|---|---|---|
| `postgres` | 5432 | `127.0.0.1:5432` (private loopback) | Relational database with persistent volume `postgres_data` |
| `redis` | 6379 | `127.0.0.1:6379` (private loopback) | Presence & Socket.IO horizontal scaling with `redis_data` |
| `backend` | 5000 | `5000` | Node.js REST API & WebSocket Gateway with healthcheck |
| `frontend` | 3000 | `3000` | Vite React Single Page Application |

Verify container health:
```bash
docker compose ps
```
Access the application at: **`http://localhost:3000`**

To stop the containers while preserving all database data:
```bash
docker compose down
```

---

## 2. Frontend Deployment: Vercel

The LINKORA frontend is fully optimized for Vercel deployment as a high-speed Single Page Application (SPA).

### Prerequisites
- Vercel CLI (`npm i -g vercel`) or GitHub integration via the Vercel Dashboard.

### Step-by-Step Vercel Setup

1. **Connect Repository:**
   - Link your GitHub / GitLab repository in the Vercel Dashboard.
2. **Configure Project Settings:**
   - **Framework Preset:** `Vite`
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Install Command:** `npm install`
3. **Environment Variables:**
   Set the following environment variables in Vercel Dashboard > Project Settings > Environment Variables:
   - `VITE_API_URL`: The public HTTPS URL of your deployed backend (e.g., `https://api.linkora.io/api` or `https://linkora-backend.onrender.com/api`)
   - `VITE_SOCKET_URL`: The public WSS/HTTPS URL of your backend (e.g., `https://api.linkora.io` or `https://linkora-backend.onrender.com`)
4. **SPA Rewrites (`vercel.json`):**
   The repository already includes `frontend/vercel.json` configured with client-side routing fallback and recommended security headers:
   ```json
   {
     "rewrites": [
       { "source": "/api/(.*)", "destination": "https://YOUR_BACKEND_DOMAIN/api/$1" },
       { "source": "/(.*)", "destination": "/index.html" }
     ],
     "headers": [
       {
         "source": "/(.*)",
         "headers": [
           { "key": "X-Content-Type-Options", "value": "nosniff" },
           { "key": "X-Frame-Options", "value": "DENY" },
           { "key": "X-XSS-Protection", "value": "1; mode=block" }
         ]
       }
     ]
   }
   ```
5. **Deploy:**
   Click **Deploy** or run `vercel --prod` from the `frontend/` directory.

---

## 3. Persistent Backend Deployment (Render / Railway / Fly.io / AWS ECS)

The LINKORA backend requires a persistent container execution environment to sustain long-lived WebSocket (Socket.IO) connections.

### Recommended Providers
- **Railway:** Native Dockerfile support, bundled managed PostgreSQL and Redis plugins.
- **Render:** Persistent Web Service with background workers and managed databases.
- **Fly.io:** Global anycast edge deployment with Docker support.
- **AWS ECS / EKS:** Enterprise multi-region deployment behind an Application Load Balancer (ALB).

### Step-by-Step Cloud Deployment (Example: Railway / Render)

1. **Provision Managed PostgreSQL:**
   - Create a PostgreSQL 15+ database instance.
   - Note the connection string: `postgresql://user:password@host:port/database?sslmode=require`.
2. **Provision Managed Redis:**
   - Create a Redis instance.
   - Note the connection string: `redis://default:password@host:port`.
3. **Deploy Backend Container:**
   - Connect the repository and select Dockerfile path: `backend/Dockerfile`.
   - Set the following production environment variables:
     ```env
     NODE_ENV=production
     PORT=5000
     CLIENT_URL=https://linkora.vercel.app
     DATABASE_URL=postgresql://user:password@host:port/database?sslmode=require
     REDIS_URL=redis://default:password@host:port
     ENABLE_REDIS=true
     JWT_SECRET=secure_production_random_secret_string_min_32_chars
     JWT_REFRESH_SECRET=secure_production_refresh_random_secret_string
     STORAGE_TYPE=s3
     AWS_REGION=us-east-1
     AWS_ACCESS_KEY_ID=AKIA...
     AWS_SECRET_ACCESS_KEY=...
     AWS_S3_BUCKET=linkora-media-production
     ```
4. **Run Database Migrations:**
   In your build command or pre-deploy hook:
   ```bash
   npx prisma db push --schema=./prisma/schema.postgresql.prisma
   ```
5. **Configure WebSocket Transport:**
   - Ensure the cloud load balancer has **WebSocket upgrades enabled** and HTTP/1.1 sticky sessions (affinity) configured if running multiple backend replicas.

---

## 4. Object Storage (S3 / Cloudflare R2 / MinIO)

LINKORA abstracts media uploads through `StorageService` (`backend/src/utils/storage.ts`):
- If `STORAGE_TYPE=local` (default in dev), uploads are persisted to `backend/uploads/` and served at `/uploads/:filename`.
- If `STORAGE_TYPE=s3`, files are uploaded directly to the S3 bucket using `@aws-sdk/client-s3` and delivered via CDN:
  - Supports AWS S3, Cloudflare R2 (with custom S3 endpoint), MinIO, or DigitalOcean Spaces.
  - Generates secure unique filenames with MIME-type verification and maximum size guards (10MB default).

---

## 5. Security & Production Checklist

- [x] **No Plaintext Passwords:** Passwords hashed with bcrypt (salt rounds = 10).
- [x] **No Secrets in Docker Images:** All sensitive parameters injected via runtime environment variables.
- [x] **Private DB & Redis:** Database and Redis ports are never exposed publicly (bound to private networks or 127.0.0.1 in Docker Compose).
- [x] **Strict CORS:** Backend strictly validates `CLIENT_URL` for both HTTP routes and Socket.IO handshakes.
- [x] **Session Identity Derivation:** Senders cannot spoof IDs; user identity is derived strictly from verified JWT tokens.
- [x] **Room & Channel Authorization:** Membership is checked in the database before granting Socket.IO room access or returning messages.
- [x] **Rate Limiting:** IP-level rate limiting enabled on auth endpoints to prevent brute-force attacks.
