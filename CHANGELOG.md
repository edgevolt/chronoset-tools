# Changelog

All notable changes to this project will be documented in this file.

## [1.0.1] - 2026-12-21
### Added
- Cloudflare Workers hosting as the `getstat-chronoset` worker (static assets with SPA routing), served at https://chronoset.getstat.dev and on `workers.dev`. Pushes to `main` deploy automatically via Workers Builds.
- `npm run deploy` (manual build and deploy) and `npm run cf:dev` (local preview on the Workers runtime) scripts.
- Configurable meeting duration (1, 2 or 3 hours) for the Global Scheduler's "Find Window" search.

### Fixed
- Global Scheduler mobile layout glitches, including the timezone picker, which now uses a custom autocomplete dropdown instead of the native datalist.

### Security
- `.gitignore` now excludes `.wrangler`, `.dev.vars*` and `.env*` so local secrets can't be committed to the public repo.

## [1.0.0] - Initial Release
### Added
- **Initial Release** of Chronoset Tools!
- Dashboard hub with draggable quick-glance widget support.
- Pomodoro feature built with custom soft-focus layout transitions and an embedded Web Audio API chimes generator.
- Full suite of DevOps utilities including real-time cron parsing, validation, and prebuilt cron presets via `cron-parser`.
- Overlap Scheduler matrix system that supports custom business hours, Holiday overlay labels, and day crossover alerts.
- Dedicated mathematical time calculator supporting duration addition and timezone delta checks.
- Standalone Extras including Swatch Internet Time (.beat) integration and an adjustable metronome.
- Fully responsive interface dynamically built entirely using CSS Grid, Flexbox layouts, and custom tokens without standard UI frameworks.
