import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";
import { withRegionalCache } from "@opennextjs/cloudflare/overrides/incremental-cache/regional-cache";
import doQueue from "@opennextjs/cloudflare/overrides/queue/do-queue";
import doShardedTagCache from "@opennextjs/cloudflare/overrides/tag-cache/do-sharded-tag-cache";

const config = defineCloudflareConfig({
  incrementalCache: withRegionalCache(r2IncrementalCache, { mode: "short-lived" }),
  queue: doQueue,
  tagCache: doShardedTagCache({ baseShardSize: 4 }),
  // Serve cached ISR pages without booting the Next.js server (less CPU).
  enableCacheInterception: true,
});

// "npm run build" runs the OpenNext build, so this must name the Next.js step
// directly or the build calls itself.
config.buildCommand = "npx next build --webpack";

export default config;
