# MARK DEVICE — Full-Stack Machinery Catalog

Complete Packaging Solution showcase & inquiry platform built with your requested stack:

| Layer | Technology | Location |
|---|---|---|
| **Frontend** | React.js + Next.js (App Router, TypeScript) | `frontend/` |
| **UI Styling** | Tailwind CSS + 3D tilt, scroll reveal, parallax & popups | `frontend/src/app/globals.css` |
| **Backend** | Python FastAPI + SQLAlchemy 2.0 + Pydantic v2 | `backend/` |
| **Database** | PostgreSQL (`psycopg[binary]`) | Managed on Render or Supabase |
| **Image Storage** | Supabase Storage (public CDN bucket) | `backend/app/supabase_storage.py` + `backend/scripts/upload_to_supabase.py` |
| **Frontend Hosting** | Vercel | `frontend/vercel.json` |
| **Backend Hosting** | Render (Web Service + PostgreSQL Blueprint) | `render.yaml` |

> All **87 HD-enhanced PDF photos** (extracted directly from your catalog PDF at 300 DPI and sharpened with unsharp masking) are stored in both `assets/pdf/` and `frontend/public/images/pdf/` so the app renders crisply immediately and uploads cleanly to Supabase Storage in one command.

---

## 1. API Endpoints (FastAPI)

| Method | Route | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/health` | Public | Health check, DB ping, Supabase status |
| `GET` | `/api/catalog` | Public | Full catalog payload (categories, 52 machine entries / 94 variants, 7 workflow steps, 6 solutions, 10 optional configs) |
| `GET` | `/api/categories` | Public | List machine categories |
| `GET` | `/api/machines` | Public | Filterable machines (`category`, `q`, `power`, `feature`, `sort`) |
| `GET` | `/api/machines/{id}` | Public | Single machine specification details |
| `POST` | `/api/quotes` | Public | Submit customer quote inquiry into PostgreSQL |
| `GET` | `/api/quotes` | `X-Admin-Key` | List saved customer quote leads |
| `PATCH` | `/api/quotes/{id}` | `X-Admin-Key` | Update quote status (`new`, `contacted`, `quoted`, `closed`) |
| `POST` / `PUT` / `DELETE` | `/api/machines` | `X-Admin-Key` | Create, update, or delete catalog machines |
| `POST` | `/api/upload` | `X-Admin-Key` | Upload a machine photo to Supabase Storage & return its public URL |

Interactive Swagger docs are automatically available at `http://localhost:8000/docs` (or `https://<your-render-url>/docs`).

---

## 2. Local Development

### A. Backend (Python FastAPI + PostgreSQL)

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env    # Edit DATABASE_URL, ADMIN_API_KEY, and optional Supabase keys
uvicorn app.main:app --reload --port 8000
```

Tables are created and seeded automatically on first startup when `AUTO_SEED=true`.  
To re-seed manually anytime:

```bash
python -m app.seed
```

### B. Frontend (Next.js + Tailwind CSS)

```bash
cd frontend
npm install
copy .env.example .env.local   # Set NEXT_PUBLIC_API_URL=http://localhost:8000
npm run dev
```

Visit `http://localhost:3000`.

> **Tip:** If the backend isn't running during preview, the Next.js app gracefully falls back to the bundled catalog snapshot and `/images/pdf/` HD photos, showing `"Catalog Snapshot Mode"` — and switches automatically to `"Live: FastAPI + PostgreSQL"` once connected.

---

## 3. Supabase Storage Setup (HD PDF Images on CDN)

1. Create a Supabase project at [supabase.com](https://supabase.com).
2. Create a **public** Storage bucket named `markdevice-images` (or let the upload script create it automatically).
3. Copy **Project URL** and **service_role** key from *Project Settings → API* into `backend/.env`:
   ```env
   SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   SUPABASE_STORAGE_BUCKET=markdevice-images
   ```
4. Upload all 87 HD PDF images and automatically rewrite PostgreSQL `image_url` rows:
   ```bash
   cd backend
   python -m scripts.upload_to_supabase
   ```
5. Optionally set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_BUCKET=markdevice-images` on Vercel as well.

---

## 4. Deploy Backend + PostgreSQL on Render

1. Push this repository to GitHub.
2. In Render, click **New → Blueprint** and select your repo — Render detects [`render.yaml`](render.yaml) automatically and provisions:
   - `markdevice-db` (PostgreSQL)
   - `markdevice-api` (Python FastAPI web service with `/api/health`)
3. Set the remaining environment variables in Render (`CORS_ORIGINS`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`).
   - Add your Vercel URL to `CORS_ORIGINS` (e.g. `https://markdevice.vercel.app`).
4. Note your live backend URL: `https://markdevice-api.onrender.com`.

---

## 5. Deploy Frontend on Vercel

1. In Vercel, click **Add New → Project** and import your GitHub repo.
2. Set **Root Directory** to `frontend`.
3. Add environment variables:
   - `NEXT_PUBLIC_API_URL=https://markdevice-api.onrender.com`
   - `NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co` *(optional)*
   - `NEXT_PUBLIC_SUPABASE_BUCKET=markdevice-images` *(optional)*
4. Click **Deploy**.
