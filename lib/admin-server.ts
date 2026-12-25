import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { isAdminUser } from '@/lib/admin';

/** Database client acting as the signed-in user, so row-level security applies to them. */
export async function getSessionSupabase() {
    return createClient(await cookies());
}

/** Returns a 401 response unless the request carries the admin's Google session. */
export async function rejectNonAdmin(): Promise<NextResponse | null> {
    const supabase = await getSessionSupabase();
    const { data: { user } } = await supabase.auth.getUser();
    if (isAdminUser(user)) return null;
    return NextResponse.json({ error: 'Admin sign-in required' }, { status: 401 });
}
