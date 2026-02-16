# Deploy SideQuest On Vercel (Free)

This app uses:
- Vite frontend (static)
- Express API (`/api/*`) on Vercel Serverless Functions
- Postgres database

## 1. Push to GitHub

```bash
cd /Users/deekshaprabhakar/Downloads/Life-Quest
git add .
git commit -m "Prepare SideQuest for Vercel deployment"
git push
```

## 2. Create free Postgres (Neon)

1. Go to Neon and create a free project.
2. Copy the connection string (pooled URL recommended).

## 3. Import into Vercel

1. Go to Vercel -> `Add New...` -> `Project`.
2. Import this GitHub repo.
3. Vercel will detect `vercel.json` in this repo.

## 4. Set environment variables (Vercel Project Settings -> Environment Variables)

- `DATABASE_URL` = your Neon connection string
- `SESSION_SECRET` = long random string (32+ chars)
- `NODE_ENV` = `production`

## 5. Run DB migrations (required)

Run locally against your production DB:

```bash
cd /Users/deekshaprabhakar/Downloads/Life-Quest
DATABASE_URL="YOUR_NEON_DATABASE_URL" npm run db:push
```

## 6. Deploy

Redeploy from Vercel dashboard (or push a new commit).

## 7. Verify

After deploy:
- Open the Vercel URL
- Sign up / sign in
- Create and complete quests
- Test `Start Fresh`

## Notes

- This repo is configured for Vercel via:
  - `vercel.json`
  - `api/[...path].ts`
- Frontend routes are rewritten to `index.html`.
- API routes stay under `/api/*`.

