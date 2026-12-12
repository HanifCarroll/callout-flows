import posthog, { type CaptureResult } from "posthog-js";

export const INTERNAL_FLAG_KEY = "callout.analytics.internal";

export function isInternalBrowser(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(INTERNAL_FLAG_KEY) === "1";
  } catch {
    return false;
  }
}

export function normalizeReferrerOrigin(raw: unknown): string | undefined {
  if (typeof raw !== "string" || !raw || raw === "$direct") return undefined;
  try {
    return new URL(raw).origin;
  } catch {
    return undefined;
  }
}

export function sanitizePosthogEvent(event: CaptureResult | null): CaptureResult | null {
  if (!event || !event.properties) return event;
  const props = { ...event.properties };
  const refOrigin = normalizeReferrerOrigin(props.$referrer);
  if (refOrigin) {
    props.$referrer = refOrigin;
    try {
      props.$referring_domain = new URL(refOrigin).hostname;
    } catch {
      delete props.$referring_domain;
    }
  } else if (typeof props.$referrer === "string" && props.$referrer !== "$direct") {
    delete props.$referrer;
  }
  return { ...event, properties: props };
}

export function initAnalytics(key: string | undefined): boolean {
  if (typeof window === "undefined") return false;
  const trimmed = key?.trim();
  if (!trimmed) return false;
  if (navigator.doNotTrack === "1" || isInternalBrowser()) return false;

  posthog.init(trimmed, {
    api_host: "/_m",
    ui_host: "https://us.posthog.com",
    cookieless_mode: "always",
    persistence: "memory",
    capture_pageview: true,
    capture_pageleave: true,
    session_recording: {
      maskAllInputs: true,
      maskInputOptions: { password: true },
    },
    save_campaign_params: false,
    before_send: sanitizePosthogEvent,
  });

  return true;
}
