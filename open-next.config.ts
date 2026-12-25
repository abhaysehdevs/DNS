import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Serves pages prerendered at build time without running the Next.js server,
// which keeps CPU use within the free Workers limit. The cache is read-only:
// product and price changes appear after the next deploy.
const config = defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});

// "npm run build" runs the OpenNext build, so the Cloudflare build command can be
// either that or "npx opennextjs-cloudflare build". This is the Next.js step inside it.
config.buildCommand = "npx next build --webpack";

export default config;
