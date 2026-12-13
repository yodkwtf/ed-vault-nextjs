# Deploying EdVault to Render (free, kept awake)

This app is a custom Express server that runs Payload + Next.js on one Node
process, so it needs a persistent Node host (not a serverless platform like
Vercel). Render's free web service fits, with an uptime pinger to stop it
sleeping.

## 1. Push the repo to GitHub

Commit the pending changes (the committed cover images under `src/media/` and
the `next.config.mjs` host update) and push.

## 2. Create the Render service

Option A - Blueprint (uses `render.yaml`):
- Render dashboard -> New -> Blueprint -> pick this repo. It reads `render.yaml`.

Option B - Manual:
- New -> Web Service -> connect the repo.
- Runtime: Node. Plan: Free.
- Build command: `npm install && npm run build`
- Start command: `npm run start`

## 3. Set environment variables (Render dashboard -> Environment)

| Variable | Value |
|---|---|
| `PAYLOAD_SECRET` | your existing secret (from `.env`) |
| `MONGODB_URL` | your existing MongoDB connection string |
| `RESEND_API_KEY` | your existing Resend key |
| `STRIPE_SECRET_KEY` | your existing Stripe secret key |
| `STRIPE_WEBHOOK_SECRET` | see step 5 (update after creating the webhook) |
| `NEXT_PUBLIC_SERVER_URL` | the Render URL, see step 4 |
| `NODE_VERSION` | `20` |

Do not set `PORT` - Render provides it and the server reads `process.env.PORT`.

## 4. Set NEXT_PUBLIC_SERVER_URL, then redeploy

Render assigns a URL like `https://ed-vault.onrender.com` only after the service
is created. `NEXT_PUBLIC_SERVER_URL` is baked in at build time, so:
1. Let the first deploy run (it may show wrong absolute links / image hosts).
2. Copy the assigned URL.
3. Set `NEXT_PUBLIC_SERVER_URL` to that exact URL.
4. Trigger a manual redeploy ("Clear build cache & deploy").

## 5. Point the Stripe webhook at Render

- Stripe dashboard -> Developers -> Webhooks -> add/edit endpoint:
  `https://<your-app>.onrender.com/api/webhook/stripe`
- Copy the signing secret into `STRIPE_WEBHOOK_SECRET` and redeploy.

## 6. Keep it awake (no idle downtime)

Render's free tier sleeps after ~15 min idle. To prevent that:
- Create a free monitor at https://uptimerobot.com (or https://cron-job.org).
- Monitor type: HTTP(s). URL: your Render URL. Interval: 5 minutes.
- This keeps one free web service within the monthly free hours.

First request after any real downtime is still slow (~30-60s cold start); the
pinger avoids that for normal idle.

## Known limitations on free Render

- RAM is 512 MB. Payload + Next can be tight; if the service OOMs on boot,
  upgrade to the paid Starter plan ($7/mo, also removes the sleep entirely).
- The disk is ephemeral: product images are committed to the repo (under
  `src/media/`) so they survive redeploys, but anything uploaded later through
  the admin panel at `/sell` will be lost on the next deploy. For persistent
  uploads, add cloud storage (S3 / Cloudflare R2 / Vercel Blob) or a paid
  persistent disk.
- The old paid-file downloads (`product_files`) were lost with the old host, so
  purchase downloads will 404 until re-uploaded.
