# Chronoset Tools

Chronoset is a collection of practical time, date, and clock utilities designed to streamline common tasks for developers and remote workers.

From a DevOps cron expression visualizer, to a global timezone overlap scheduler for remote teams, to a distraction-free Pomodoro timer—Chronoset aims to replace your scattered browser tabs with a single, convenient digital toolkit.

**Live:** https://chronoset.getstat.dev

## Features
- **Time Calculator:** Add, subtract, and manipulate days/hours/minutes with precision. Includes Epoch translation and age calculators.
- **Pomodoro Timer:** A dynamic, distraction-free focus timer that smoothly adapts to your screen layout with an embedded chime synthesizer.
- **Global Scheduler:** Drag-and-drop timezone overlay to find the exact optimal hours that sync with the awake hours of international teams, with a configurable 1–3 hour meeting window.
- **DevOps Toolkit:** Convert, test, and translate complex Cron expressions and examine explicit next-run timestamps.
- **Countdown Tool:** A persistent widget builder to pin important upcoming metrics to your local dashboard.
- **Extras:** Features Swatch Internet Time and an adjustable metronome.

## Running Locally

Because this is a standalone React frontend, you'll need Node.js installed to run it locally. 

**Setup Instructions:**
1. Clone the repository and navigate into the folder:
   ```bash
   git clone https://github.com/edgevolt/chronoset-tools.git
   cd chronoset-tools
   ```
2. Install the necessary dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open the localhost URL in your browser to view the app!

## Deployment

Chronoset is hosted on Cloudflare Workers (static assets, SPA routing) as the `getstat-chronoset` worker, configured in `wrangler.jsonc`:
- https://chronoset.getstat.dev
- the worker's `*.workers.dev` URL

Pushes to `main` build and deploy automatically via Cloudflare Workers Builds. To deploy manually, run `npx wrangler login` once, then `npm run deploy`. To preview the production build locally on the Workers runtime, run `npm run cf:dev`.

Security headers (Content Security Policy, HSTS, etc.) and asset caching rules live in `public/_headers`, which Vite copies into the build. If you add a new external resource (fonts, scripts, APIs), allow its host in the Content Security Policy there or the browser will block it.

No account IDs, tokens, or secrets are stored in this repo. If a secret is ever needed, use `wrangler secret put` or a local `.dev.vars` file (gitignored).

## Tech Stack
React, Vite, pure CSS (No frameworks!), Luxon.
