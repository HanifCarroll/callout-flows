# Callout Flows — Public Interactive Screen & User-Flow Viewer

Public portfolio showcase of an interactive mobile screen and user-flow review map, powered by a real Expo Router mobile app (**Callout** — Field Dispatch & Job Check-In for trades and home-service crews).

## Host & Security
- Custom domain: `https://demo-map.hanifcarroll.com` (`workers_dev: false`, `preview_urls: false`, `assets.run_worker_first: true`).
- Public demo mode: no password gate, no D1 database, and zero credentials or real customer records. All mobile sample data (Northstar Mechanical & HVAC, technician Devon Alvarez, dispatcher Carla Morales, 555-01xx phone numbers, fictional addresses) is synthetic.
- Worker endpoints:
  - `GET /api/health` -> `200 { ok: true, app: "callout-flows", mode: "public-demo" }` (`Cache-Control: no-store`).
  - Unknown `/api/*` -> `404 { error: "not_found" }`.
  - Static assets served via `env.ASSETS` with SPA fallback to `/index.html`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Cache-Control: public, max-age=86400` on `/shots/*`.

## Public Inline Comment Pins (`localStorage` Sandbox)
- Storage key: `callout_demo_pins_v1` in browser `localStorage` (falls back gracefully to in-memory state if `localStorage` is unavailable or malformed).
- Seeded with 6 realistic review pins across iOS, Android, and App Icons (including photo-gate, gloved-hand tap target, gate-code pinning, signature clear action, SMS preview, and Option B icon contrast feedback).
- Supports creating pins (`x: 0..100`, `y: 0..100` on `ios` or `android`), threaded replies, resolve/reopen toggles, deletions, deep links (`?mode=...&journey=...&step=...&platform=...&q=...&screen=...&screenPlatform=...&pin=...`), and a one-click **Reset demo** restore.
- **Shared viewer package:** Uses `@hanifcarroll/flow-map-viewer` (`github:HanifCarroll/flow-map-viewer#v0.1.0`) for Flow Map (with slim dark phone bezels and interactive MiniMap), Walkthrough, All Screens, App Icons comparison, `PinDrawer`, ELK layout, and `nuqs` URL state.

## Mobile App (`mobile/`) — 9 Screens Across 3 Journeys
1. **Today’s Route (`todays-route`)**: `route-today` -> `job-details` -> `job-on-site`
2. **Job Completion (`job-completion`)**: `job-on-site` -> `photo-checklist` -> `customer-signoff` -> `job-signed-off` (motion clip)
3. **Dispatch & Alerts (`dispatch-alerts`)**: `route-today` / `job-on-site` -> `flag-issue` -> `reschedule-notify` -> `crew-overview`
- **App Icons comparison:** Option A (Slate Badge) and Option B (High-Contrast Field Mark) captured on clean iOS Simulator and Android Emulator home screens.
