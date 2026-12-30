# Kompile Scale-Up & Deployment Plan

A phased roadmap to transition **Kompile** from direct single-instance deployment to a containerized, horizontally scalable architecture using **Docker** and **Redis**.

---

## Current Architecture Snapshot

- **Frontend (`client/`)**: React + Vite + Tailwind, suited for static/CDN hosting (e.g., Vercel).
- **Backend (`server/`)**: Node.js + Express 5 + Mongoose (MongoDB) + `node-cron`.
- **Current Single-Instance Bottlenecks**:
  - **In-memory rate limiting** (`server/src/middlewares/rateLimit.middleware.js`): Counters live in a per-process `Map`, so limits reset on restart and are not shared across multiple server instances.
  - **In-memory sync deduplication** (`activeSyncs` in `server/src/controllers/platform.controller.js`): Only deduplicates concurrent `syncAllProfiles` calls within one process.
  - **Cron execution** (`server/src/jobs/contestSync.job.js`): `node-cron` runs inside the web server process; scaling to multiple containers will trigger duplicate contest syncs unless locked or isolated.
  - **Synchronous external API calls**: `syncAllProfiles` holds HTTP connections open while fetching LeetCode, Codeforces, GitHub, and GeeksforGeeks data.
  - **Repeated MongoDB reads**: Hot read endpoints (`/api/v1/events/contests`, `/api/v1/leaderboard`, `/api/v1/companies`, cached platform stats) hit MongoDB on every request.

---

## Phase 1: Containerize Backend with Docker

**Goal:** Reproducible builds, isolated resources, and one-command local/production orchestration while keeping `client/` on Vercel (or serving it via Nginx if self-hosting everything).

### Action Items
1. **Create `server/Dockerfile`** (multi-stage build):
   - Base on `node:22-alpine`.
   - Install production dependencies with `npm ci --omit=dev` (handles native `bcrypt` cleanly inside the container).
   - Run as a non-root `node` user.
   - Add a `HEALTHCHECK` calling `GET /api/v1/healthcheck`.
2. **Create `server/.dockerignore`**:
   - Exclude `node_modules`, `.env`, `.git`, logs, and local artifacts.
3. **Create root `docker-compose.yml`**:
   - `server` service (exposes port `8000`, loads `server/.env`, depends on `redis`).
   - `redis` service (`redis:7-alpine` with AOF persistence enabled and memory limit).
   - Optional `nginx` / `caddy` reverse proxy for TLS termination and `X-Forwarded-For` headers (`app.set("trust proxy", 1)` is already configured in `server/src/app.js`).
4. **CI/CD Pipeline**:
   - Build & push tagged Docker images on merge to `main` (e.g., GitHub Actions → GHCR/Docker Hub).
   - Deploy by pulling the new image tag and restarting the container with zero-downtime/rolling swap.

---

## Phase 2: Introduce Redis for Shared State & Caching

**Goal:** Eliminate per-process state so multiple backend instances behave consistently and MongoDB read load drops significantly.

### Action Items
1. **Distributed Rate Limiting**:
   - Replace the in-memory `Map` store in `server/src/middlewares/rateLimit.middleware.js` with a Redis-backed store (`INCR` + `PEXPIRE` or `rate-limiter-flexible`).
   - Preserves the **10-minute `sync/all` cooldown**, auth brute-force limits, and contest sync limits across restarts and multiple replicas.
2. **Hot-Endpoint Response Caching (Read-Through)**:
   - Cache high-traffic, low-churn reads in Redis with short TTLs:
     - `GET /api/v1/events/contests` & `/contests/today` → TTL `2–5 min` (invalidate on `syncContestEvents`).
     - `GET /api/v1/leaderboard` & room leaderboards → TTL `1–2 min`.
     - `GET /api/v1/companies` & sheet metadata → TTL `10–30 min`.
     - `GET /api/v1/platforms/:platform/:username?cached=true` → TTL `5–10 min` (invalidate on sync).
3. **Distributed Cron Lock**:
   - Guard `contestSync.job.js` with a Redis lock (`SET lock:contest-sync 1 NX EX 300`) so only one container executes the scheduled contest sync, or run cron in a dedicated single-replica `worker` container.
4. **Distributed Sync Deduplication**:
   - Replace `activeSyncs` `Map` in `platform.controller.js` with a Redis lock key (`lock:sync:${userId}`) so a user cannot trigger parallel syncs across different instances.

---

## Phase 3: Offload Heavy Syncs to a Background Queue

**Goal:** Prevent slow third-party APIs (LeetCode, GFG, Codeforces, GitHub) from tying up Express request workers.

### Action Items
1. **Add BullMQ (backed by Redis)**:
   - Enqueue `syncAllProfiles` and scheduled contest syncs as background jobs with automatic retries, exponential backoff, and per-platform rate limiting.
   - `POST /api/v1/platforms/sync/all` returns `202 Accepted` with a `jobId` (and `nextSyncAt`), while the client polls `GET /api/v1/platforms/sync/status/:jobId` or receives a completion update.
2. **Dedicated Worker Container**:
   - Run a separate `worker` service in `docker-compose.yml` using the same `server` Docker image with `CMD ["node", "src/worker.js"]`.
   - Allows scaling API containers and sync workers independently.

---

## Phase 4: Horizontal Scaling, Database Tuning & Observability

**Goal:** Handle traffic spikes reliably with visibility into latency and failures.

### Action Items
1. **Horizontal API Scaling**:
   - Run `2+` replicas of the `server` container behind Nginx / cloud load balancer.
   - Verify statelessness: JWT auth + Redis rate limits + Redis cache + MongoDB (no local file uploads or sticky sessions required).
2. **MongoDB Optimization**:
   - Audit indexes on `PlatformProfile`, `ContestEvent`, `UserSheetProgress`, and `RoomContest` using `.explain("executionStats")`.
   - Configure Mongoose connection pool sizing (`maxPoolSize`) per container so total connections stay within MongoDB Atlas/host limits.
3. **Observability & Alerts**:
   - Leverage existing `requestTiming` middleware (`server/src/middlewares/requestTiming.middleware.js`) to log slow endpoints (`> 500ms`) in structured JSON.
   - Track `429` rate-limit hits, upstream platform sync failure rates, Redis memory usage, and container healthchecks.

---

## Recommended Rollout Order

| Stage | Trigger to Adopt | Effort | Impact |
| :--- | :--- | :--- | :--- |
| **1. Dockerize `server/`** | Anytime (best done before scaling) | Low | High (reproducible deploys, easy rollbacks) |
| **2. Redis Rate Limits & Cache** | Deploying `2+` replicas or high DB read load | Medium | High (shared cooldowns, fast reads, cron safety) |
| **3. BullMQ Worker Queue** | Sync timeouts or high concurrent user syncs | Medium | High (non-blocking API, resilient retries) |
| **4. Multi-Replica + Monitoring** | Sustained traffic growth | Low–Medium | High (fault tolerance & visibility) |
