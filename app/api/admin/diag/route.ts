import { rejectNonAdmin } from '@/lib/admin-server';
import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

// Admin diagnostic — returns ONLY the list of columns PostgREST sees for
// each table (no row data). Gated by ADMIN_SYNC_SECRET so it can't be
// used to infer schema anonymously.
export async function GET(req: Request) {
    const denied = await rejectNonAdmin();
    if (denied) return denied;

    if (!supabaseUrl || !serviceKey) {
        return NextResponse.json({ error: 'SUPABASE_SERVICE_ROLE_KEY not set' }, { status: 500 });
    }
    const required = process.env.ADMIN_SYNC_SECRET;
    if (required) {
        const auth = req.headers.get('authorization') || '';
        if (auth !== `Bearer ${required}`) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
    }

    const supabase = createClient(supabaseUrl, serviceKey);
    const tables = ['orders', 'order_items', 'products', 'customers', 'coupons', 'redirects', 'audit_logs', 'categories'];
    const schema: Record<string, { exists: boolean; columns: string[]; error?: string }> = {};

    for (const t of tables) {
        const probe = await supabase.from(t).select('*').limit(1);
        const columns = probe.data && probe.data[0] ? Object.keys(probe.data[0]) : [];
        schema[t] = {
            exists: !probe.error,
            columns,
            error: probe.error?.message,
        };
    }
    return NextResponse.json(schema);
}
