# Deploying EVENTRA

EVENTRA has three parts, and each is hosted where it fits best. All three services have free plans.

| Part | Host | Why |
|---|---|---|
| PostgreSQL database | [Neon](https://neon.tech) | Managed Postgres 17; the free database doesn't expire |
| Express API (`backend/`) | [Render](https://render.com) | Runs a Node server; configured by [`render.yaml`](render.yaml) |
| React app (`frontend/`) | [Vercel](https://vercel.com) | Hosts the static build; configured by [`frontend/vercel.json`](frontend/vercel.json) |

```
Browser ──> Vercel (React app) ──HTTPS + JWT──> Render (Express API) ──> Neon (PostgreSQL)
```

Pushing to `main` redeploys the API (Render) and the frontend (Vercel) automatically.

## What is already set up in the repo

- **`render.yaml`:** defines the build, which installs dependencies, applies database migrations (`prisma migrate deploy`), compiles TypeScript, then creates the admin and the demo events. Both seeds are safe to run on every deploy. It also sets the health check `/api/health`, and has Render generate a random `JWT_SECRET`.
- **`frontend/vercel.json`:** sends every path to `index.html`, so refreshing a page such as `/bookings` works.
- **CORS:** the API only answers the sites listed in `CORS_ORIGIN`. In production it refuses to start without that setting.
- **Secrets:** no secrets are committed. You enter them in each service's dashboard.

## Step-by-step

> Don't paste passwords or connection strings into chats, issues or commits. Enter them only in the services' own settings pages.

### 1. Database (Neon)
1. Sign up at neon.tech (signing in with GitHub is easiest).
2. Create a project named `eventra`. Choose Postgres 17 and the region **AWS Asia Pacific (Singapore)**.
3. Open **Connect**, turn **Connection pooling off**, and copy the connection string. It starts with `postgresql://` and ends with `?sslmode=require`. Prisma's migrations need this direct (unpooled) connection.

### 2. API (Render)
1. Sign up at render.com with GitHub, and allow it access to this repository.
2. Click **New → Blueprint**, pick this repository and the `main` branch. Render reads `render.yaml`.
3. Render asks for the values the repository deliberately leaves out:
   - `DATABASE_URL`: the Neon string from step 1.
   - `CORS_ORIGIN`: the address your frontend will have, e.g. `https://eventra-yourname.vercel.app`. Choose the Vercel project name now and use the same one in step 3.
   - `ADMIN_EMAIL` and `ADMIN_PASSWORD`: the admin account for the live site. Use a strong password that you don't use anywhere else.
4. Click **Apply**. The first build takes a few minutes. When it finishes, open `https://<your-service>.onrender.com/api/health`. It should show `{"status":"ok"}`. Copy the service URL.

### 3. Frontend (Vercel)
1. Sign up at vercel.com with GitHub.
2. Click **Add New → Project** and import this repository.
3. Set **Project Name** to the name you used in `CORS_ORIGIN`, and set **Root Directory** to `frontend`. Vercel detects Vite by itself.
4. Under **Environment Variables**, add `VITE_API_URL` = `https://<your-service>.onrender.com/api`.
5. Click **Deploy**. Then open the site, register, and book a ticket.

If Vercel gives a different address than the one you planned, go to Render → your service → **Environment**, update `CORS_ORIGIN` to the real address (several can be listed, separated by commas), and save. Render redeploys by itself.

## Good to know
- **Cold starts:** Render's free plan puts the API to sleep after about 15 minutes without visitors. The first request after that takes up to a minute while it wakes up, so open the site a minute before a demo.
- **Demo events:** dates are set relative to the first deploy, so they slowly become past events. New ones can be added from the admin pages.
- **Admin access:** never publish the admin login. Share it privately with reviewers if they need to try the admin features.
- **Changing the API address:** `VITE_API_URL` is built into the frontend, so after changing it you need to redeploy on Vercel.
