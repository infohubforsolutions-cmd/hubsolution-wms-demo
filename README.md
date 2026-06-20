# The HUB — KPI Command Center

A single-file, static web app for the KPI Command Center prototype: macro-to-micro
KPI funnels, role-based "information orchestration" (CEO / Manager / Supervisor,
switchable top-right), global facility + time-range filters, domino-effect KPI
interlinkage, contextual hygiene scorecards, 3-level drill-down modals, and
AI-assistant action flows.

No build step required — `index.html` loads React, Tailwind CSS, and Babel
from public CDNs and renders the whole app client-side. This makes it trivial
to deploy as a static site.

## What's in this folder

- `index.html` — the entire application (HTML + embedded React/Babel script)
- `vercel.json` — tells Vercel this is a static site (no build command)
- `.gitignore`
- `README.md` — this file
- `source-component-reference.jsx` — the original React component source,
  kept for reference if you want to later migrate this into a proper Vite/React
  build pipeline (e.g. to add npm packages, routing, or a backend). Not used
  by the deployed site itself.

## 1. Upload to GitHub

1. Go to [github.com/new](https://github.com/new) and create a new repository
   (e.g. `hub-kpi-dashboard`). Keep it **Public** or **Private** — either works
   with Vercel's free tier.
2. On the new repo's page, click **uploading an existing file**.
3. Drag in `index.html`, `vercel.json`, `.gitignore`, and `README.md` from this
   folder (skip `source-component-reference.jsx` unless you want it archived
   in the repo too — it's harmless to include).
4. Click **Commit changes**.

## 2. Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in (GitHub login is easiest).
2. Click **Add New → Project**.
3. Select **Import Git Repository** and choose the repo you just created.
4. Vercel will detect it as a static site because of `vercel.json`. Leave all
   settings as default.
5. Click **Deploy**. In about 15–30 seconds you'll get a live URL like
   `https://hub-kpi-dashboard-yourname.vercel.app`.

From then on, any time you push a change to `index.html` on GitHub, Vercel
automatically redeploys.

## 3. View on mobile

Open the live Vercel URL on your phone's browser — the layout is fully
responsive (sidebar becomes a drawer, modals go full-screen, the filter bar
and hygiene scorecard scroll horizontally). No app install needed.

## Notes

- All data in this prototype (KPI trends, facility names, insights, domino
  chains) is mock/sample data generated for demonstration.
- The "AI Assistant", "Run ROI Analysis", "Place Purchase Order", and audit
  trail flows are simulated client-side — no backend or real email is sent.
- Because this is a static CDN-based build, it requires an internet
  connection to load React/Tailwind/Babel from `unpkg.com` and
  `cdn.tailwindcss.com` the first time the page loads.
- To connect real data sources or move to a proper build pipeline (faster
  load, no CDN dependency, ability to add npm packages), use
  `source-component-reference.jsx` as the starting point for a Vite + React
  project — ask if you'd like that scaffolding regenerated.
