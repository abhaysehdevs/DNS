import type { NextConfig } from "next";
import { CATEGORIES } from "./lib/categories";
import { fetchSavedRedirects, mergeRedirects } from "./lib/saved-redirects";

// /shop?cat=Tools (or ?category=...) -> /shop/category/hand-tools
const categoryQueryRedirects = CATEGORIES.flatMap((c) => {
  const names = [c.slug, c.categoryKey, c.name, ...c.aliases];
  const values = Array.from(new Set(names.flatMap((v) => [v, v.toLowerCase()])));
  return values.flatMap((value) =>
    ["cat", "category"].map((key) => ({
      source: "/shop",
      has: [{ type: "query" as const, key, value }],
      destination: `/shop/category/${c.slug}`,
      permanent: true,
    })),
  );
});

const nextConfig: NextConfig = {
  trailingSlash: false,
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  async headers() {
    // Content Security Policy: locks script/style/img/connect to this
    // origin + the few third parties the storefront actually uses
    // (Supabase storage/API, Resend/Shiprocket webhooks via our own
    // routes, Google Fonts). Report-only would be safer but Report-To
    // isn't wired; this is the enforcing policy.
    const csp = [
      "default-src 'self'",
      "base-uri 'self'",
      "frame-ancestors 'self'",
      "object-src 'none'",
      "form-action 'self' https://formsubmit.co",
      // Next.js inline bootstrap + Framer Motion need 'unsafe-inline';
      // 'unsafe-eval' is required by the dev chunk loader.
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "img-src 'self' data: blob: https:",
      "media-src 'self' https:",
      "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://apiv2.shiprocket.in https://api.resend.com https://formsubmit.co https://www.google-analytics.com",
      "worker-src 'self' blob:",
      "manifest-src 'self'",
      // Google Maps embed used on the contact page.
      "frame-src 'self' https://www.google.com https://maps.google.com https://www.google.com/maps/",
      "upgrade-insecure-requests",
    ].join('; ');

    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), payment=(self), interest-cohort=()',
          },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
          { key: 'Cross-Origin-Resource-Policy', value: 'same-site' },
          { key: 'Content-Security-Policy', value: csp },
        ],
      },
      {
        // API routes should never be cached by a shared cache.
        source: '/api/:path*',
        headers: [
          { key: 'Cache-Control', value: 'private, no-store, max-age=0' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
      {
        // Middleware may set refreshed auth cookies here; never share-cache it.
        source: '/account/:path*',
        headers: [{ key: 'Cache-Control', value: 'private, no-store, max-age=0' }],
      },
      {
        // Lock the admin surface out of search indexes and iframes
        // entirely. Never let it be embedded anywhere.
        source: '/admin/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Cache-Control', value: 'private, no-store, max-age=0' },
        ],
      },
    ];
  },
  async redirects() {
    const fixed = [
      ...categoryQueryRedirects,

      // 1. Category root-level shortcuts (resolves GSC redirect errors)
      { source: '/chemicals', destination: '/shop/category/chemicals', permanent: true },
      { source: '/packaging', destination: '/shop/category/packaging', permanent: true },
      { source: '/polishing', destination: '/shop/category/polishing', permanent: true },
      { source: '/hand-tools', destination: '/shop/category/hand-tools', permanent: true },
      { source: '/machines', destination: '/shop/category/machines', permanent: true },
      { source: '/consumables', destination: '/shop/category/consumables', permanent: true },
      { source: '/bullion', destination: '/shop/category/bullion', permanent: true },
      { source: '/shop/category/tools', destination: '/shop/category/hand-tools', permanent: true },
      { source: '/shop/category/goldsmith-tools', destination: '/shop/category/hand-tools', permanent: true },

      // 3. High-priority legacy product URLs & GSC 404 remediations
      { source: '/shop/graphite-crucible-70-70', destination: '/shop/dinanaths-graphite-crucible-1405', permanent: true },
      { source: '/shop/graphite-crucible-75-75', destination: '/shop/dinanaths-graphite-crucible-1405', permanent: true },
      { source: '/shop/dinanaths-graphite-crucible', destination: '/shop/dinanaths-graphite-crucible-1405', permanent: true },
      { source: '/shop/e020a21b-e90e-4330-b619-f7ce9664564e', destination: '/shop/dinanaths-graphite-crucible-1405', permanent: true },
      { source: '/shop/magnetic-polishing-machine-8-inch', destination: '/shop/magnetic-polishing-machine-0743', permanent: true },
      { source: '/shop/marathon-m4-lab-micromotor', destination: '/shop/marathon-m4-lab-micromotor-5146', permanent: true },
      { source: '/shop/tik-tak-silver-cleaner', destination: '/shop/tik-tak-silver-cleaner-8225', permanent: true },
      { source: '/shop/suhaga-goti-khaar-goti', destination: '/shop/suhaga-goti-khaar-goti-7767', permanent: true },
      { source: '/shop/nipper-cutter', destination: '/shop/dinanath-s-stainless-steel-mini-diagonal-nipper-4601', permanent: true },
      { source: '/shop/lakh-bangle-choodi', destination: '/shop/lakh-bangle-choodi-3331', permanent: true },
      { source: '/shop/metal-ear-piercing-gun-with-marking-pen-and-supporting-mirror', destination: '/shop/metal-ear-piercing-gun-with-marking-pen-and-supporting-mirror-3915', permanent: true },
      { source: '/shop/foredom-machine-hang-up-flexible-shaft-hanging-machine', destination: '/shop/foredom-machine-hang-up-flexible-shaft-machine-for-multipurpose-task-carving-cutting-grinding-sanding-polishing-and-craft-work-professional-rotary-tool-with-variable-speed-contro', permanent: true },
      { source: '/shop/1kg-gold-silver-ingot-mould-3321', destination: '/shop/1kg-gold-silver-ingot-mould', permanent: true },
      { source: '/shop/2-in-1-manual-casting-machine', destination: '/shop/2-in-1-manual-casting-machine-2939', permanent: true },
      { source: '/shop/auto-clamp-wax-injector-with-vaccum-pump', destination: '/shop/auto-clamp-wax-injector-with-vaccum-pump-0837', permanent: true },
      { source: '/shop/black-kasauti-gold-testing-stone-big-size', destination: '/shop/black-kasauti-gold-testing-stone-big-size-6675', permanent: true },
      { source: '/shop/black-kasauti-gold-testing-stone-medium-size', destination: '/shop/black-kasauti-gold-testing-stone-medium-size-3076', permanent: true },
      { source: '/shop/black-kasauti-gold-testing-stone-small-size', destination: '/shop/black-kasauti-gold-testing-stone-small-size-8148', permanent: true },
      { source: '/shop/silver-coin-card-pack', destination: '/shop/silver-coin-card-pack-9989', permanent: true },

      // 4. Remove public exposure of /seed route
      {
        source: '/seed',
        destination: '/shop',
        permanent: true,
      },
      {
        source: '/seed/:path*',
        destination: '/shop',
        permanent: true,
      },
    ];
    return mergeRedirects(fixed, await fetchSavedRedirects()) as typeof fixed;
  },
  async rewrites() {
    return [
      {
        source: '/google-merchant-feed',
        destination: '/google-merchant-feed.xml',
      },
      {
        source: '/merchant-feed.xml',
        destination: '/google-merchant-feed.xml',
      },
      {
        source: '/google-products.xml',
        destination: '/google-merchant-feed.xml',
      },
      {
        source: '/feed.xml',
        destination: '/google-merchant-feed.xml',
      },
      {
        source: '/merchant-feed.html',
        destination: '/google-merchant-feed.xml',
      },
      {
        source: '/google-products.html',
        destination: '/google-merchant-feed.xml',
      },
    ];
  },
};

export default nextConfig;
