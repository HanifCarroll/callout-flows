# Callout — Interactive Mobile Screen & Flow Viewer

Public showcase of an interactive review map for iOS and Android mobile apps, backed by a real, working Expo Router app (**Callout** — Field Dispatch & Job Check-In for HVAC, plumbing, and home-service crews).

- **Live Demo:** https://demo-map.hanifcarroll.com

## What This Shows
- **Interactive Flow Map (`@xyflow/react` + `elkjs`):** All 9 screens laid out across 3 user journeys with journey filtering, search, and hover-to-play motion clips.
- **Walkthrough Mode:** Step-by-step guided journey viewer with swipe support, keyboard navigation, highlights, and real iOS vs. Android UI comparison (`iPhone`, `Android`, and desktop `Side by side`).
- **All Screens & App Icons:** Full screen grid plus side-by-side comparison of two launcher icon concepts captured directly on iOS Simulator and Android Emulator home screens.
- **Inline Comment Pins:** Tap anywhere on a screen to drop a numbered pin, reply, or resolve feedback (seeded with realistic review notes and saved locally in your browser with a one-click reset).

## Repo Structure
- `src/` — Vite + React + TypeScript + Tailwind v4 interactive screen viewer
- `worker/` — Cloudflare Worker serving static assets + `/api/health`
- `public/shots/` — Real iOS Simulator & Android Emulator captures (WebP screenshots, `440px` thumbnails, H.264 MP4 motion clips, and launcher icons)
- `mobile/` — Real Expo Router mobile app (`Callout`) with synthetic local dispatch data

## Local Development

```bash
# Viewer + Worker tests
bun install
bun run check
bun run test
bun run dev

# Mobile app (Expo Router)
cd mobile
bun install
npx tsc --noEmit
bun test
```
