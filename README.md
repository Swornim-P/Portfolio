# Swornim Pangeni - Portfolio

Next.js (App Router) + Sanity + Cloudflare Turnstile, deployed on Vercel.

## Develop

```bash
cp .env.example .env.local   # fill in values
npm install
npm run dev                  # site at :3000, Studio at /studio
npm run lint && npm run typecheck && npm run build
```

Use Cloudflare's Turnstile test keys locally.

## Deploy on Vercel

1. Push to GitHub, then Import the repo in Vercel (Next.js is auto-detected).
2. Add every variable from `.env.example` under Project Settings, Environment Variables
   (`NEXT_PUBLIC_SITE_URL` = your final https URL; `CONTACT_FROM_EMAIL` must be a verified Resend sender).
3. Add the Vercel and custom domains to Sanity CORS origins (never `*`) at manage.sanity.io.
4. Sanity webhook: POST `https://<your-domain>/api/revalidate` with header
   `x-revalidate-secret: <SANITY_REVALIDATE_SECRET>`, trigger on create/update/delete.
5. Add the custom domain, then submit `/sitemap.xml` to Google Search Console.
6. Enable Vercel WAF rate limiting on `/api/contact` for strict limits (the in-code limiter is best-effort per instance).

## Content

Create one document each for `siteSettings`, `hero`, `about` in the Studio, then services, projects (with slug), skill groups, experience and education. Until then the site shows a minimal fallback.
