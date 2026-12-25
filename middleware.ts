import { type NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/middleware';

export async function middleware(request: NextRequest) {
  return await createClient(request);
}

// Only admin and account pages need the Supabase session refresh. Public pages
// must not run this, so they can be served from cache.
// Keep this file named middleware.ts: Cloudflare support for proxy.ts is experimental.
export const config = {
  matcher: ['/admin/:path*', '/account/:path*'],
};
