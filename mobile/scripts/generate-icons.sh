#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ASSETS="$ROOT/assets"
PUBLIC="$ROOT/../public"
TMP="$(mktemp -d)"
trap "rm -rf $TMP" EXIT

# Option A: Slate Badge (#0F172A background, #F59E0B mark, #0F172A cutout bolt)
cat > "$TMP/icon-a.svg" << "SVG"
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <radialGradient id="bgA" cx="50%" cy="35%" r="70%">
      <stop offset="0%" stop-color="#1E293B"/>
      <stop offset="100%" stop-color="#0F172A"/>
    </radialGradient>
  </defs>
  <rect width="1024" height="1024" fill="url(#bgA)"/>
  <!-- Pin body -->
  <path d="M512 178c-154.6 0-280 123.8-280 276.6 0 189.2 214.2 356.7 256.8 387.8a39.6 39.6 0 0 0 46.4 0C577.8 811.3 792 643.8 792 454.6 792 301.8 666.6 178 512 178z" fill="#F59E0B"/>
  <!-- Inner circular badge -->
  <circle cx="512" cy="442" r="142" fill="#0F172A"/>
  <!-- Crisp service bolt -->
  <path d="M532 342l-84 114h62l-20 88 86-116h-62l18-86z" fill="#FEF3C7"/>
</svg>
SVG

cat > "$TMP/android-a-fg.svg" << "SVG"
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <g transform="translate(512 512) scale(0.66) translate(-512 -512)">
    <path d="M512 178c-154.6 0-280 123.8-280 276.6 0 189.2 214.2 356.7 256.8 387.8a39.6 39.6 0 0 0 46.4 0C577.8 811.3 792 643.8 792 454.6 792 301.8 666.6 178 512 178z" fill="#F59E0B"/>
    <circle cx="512" cy="442" r="142" fill="#0F172A"/>
    <path d="M532 342l-84 114h62l-20 88 86-116h-62l18-86z" fill="#FEF3C7"/>
  </g>
</svg>
SVG

# Option B: High-Contrast Field Mark (#F59E0B background, #0F172A mark, #FBBF24 cutout bolt)
cat > "$TMP/icon-b.svg" << "SVG"
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <linearGradient id="bgB" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FBBF24"/>
      <stop offset="100%" stop-color="#D97706"/>
    </linearGradient>
  </defs>
  <rect width="1024" height="1024" fill="url(#bgB)"/>
  <path d="M512 178c-154.6 0-280 123.8-280 276.6 0 189.2 214.2 356.7 256.8 387.8a39.6 39.6 0 0 0 46.4 0C577.8 811.3 792 643.8 792 454.6 792 301.8 666.6 178 512 178z" fill="#0F172A"/>
  <circle cx="512" cy="442" r="142" fill="#FFFFFF"/>
  <path d="M532 342l-84 114h62l-20 88 86-116h-62l18-86z" fill="#D97706"/>
</svg>
SVG

cat > "$TMP/android-b-fg.svg" << "SVG"
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <g transform="translate(512 512) scale(0.66) translate(-512 -512)">
    <path d="M512 178c-154.6 0-280 123.8-280 276.6 0 189.2 214.2 356.7 256.8 387.8a39.6 39.6 0 0 0 46.4 0C577.8 811.3 792 643.8 792 454.6 792 301.8 666.6 178 512 178z" fill="#0F172A"/>
    <circle cx="512" cy="442" r="142" fill="#FFFFFF"/>
    <path d="M532 342l-84 114h62l-20 88 86-116h-62l18-86z" fill="#D97706"/>
  </g>
</svg>
SVG

cat > "$TMP/header-icon.svg" << "SVG"
<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 1024 1024">
  <path d="M512 120c-192 0-348 153.6-348 343.3 0 235 266 443 319 481.6a49 49 0 0 0 58 0c53-38.6 319-246.6 319-481.6C860 273.6 704 120 512 120z" fill="#F59E0B"/>
  <circle cx="512" cy="448" r="174" fill="#0F172A"/>
  <path d="M536 324l-104 142h78l-24 110 106-144h-76l20-108z" fill="#FEF3C7"/>
</svg>
SVG

rsvg-convert -w 1024 -h 1024 "$TMP/icon-a.svg" -o "$TMP/icon-a-alpha.png"
magick "$TMP/icon-a-alpha.png" -alpha remove -alpha off "$ASSETS/icon-option-a.png"
rsvg-convert -w 1024 -h 1024 "$TMP/android-a-fg.svg" -o "$ASSETS/android-icon-a-fg.png"

rsvg-convert -w 1024 -h 1024 "$TMP/icon-b.svg" -o "$TMP/icon-b-alpha.png"
magick "$TMP/icon-b-alpha.png" -alpha remove -alpha off "$ASSETS/icon-option-b.png"
rsvg-convert -w 1024 -h 1024 "$TMP/android-b-fg.svg" -o "$ASSETS/android-icon-b-fg.png"

rsvg-convert -w 256 -h 256 "$TMP/header-icon.svg" -o "$PUBLIC/callout-icon.png"

cp "$ASSETS/icon-option-a.png" "$ASSETS/icon.png"
cp "$ASSETS/android-icon-a-fg.png" "$ASSETS/android-icon-foreground.png"
