import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

function escapeHtmlAttr(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function cloudflareWebAnalyticsPlugin(token: string | undefined): Plugin {
  const trimmed = token?.trim();
  return {
    name: "cloudflare-web-analytics",
    transformIndexHtml(html) {
      if (!trimmed) return html;
      const beaconConfig = escapeHtmlAttr(JSON.stringify({ token: trimmed }));
      return html.replace(
        "</head>",
        `  <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon="${beaconConfig}"></script>\n  </head>`,
      );
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const cfToken = process.env.VITE_CF_BEACON_TOKEN ?? env.VITE_CF_BEACON_TOKEN;

  return {
    plugins: [react(), tailwindcss(), cloudflareWebAnalyticsPlugin(cfToken)],
    build: {
      outDir: "dist",
      emptyOutDir: true,
    },
  };
});
