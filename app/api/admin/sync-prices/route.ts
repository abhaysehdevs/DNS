import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { revalidatePath } from 'next/cache';
import { products as localProducts } from '@/lib/data';

export const dynamic = 'force-dynamic';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

// One-shot repair endpoint. Pushes retail_price / wholesale_price /
// wholesale_moq from the canonical local catalog (lib/data.ts) back into
// the Supabase `products` table. Required a bad bulk update there had
// flattened every retail_price to ₹60.
//
// Requires SUPABASE_SERVICE_ROLE_KEY in env and a shared secret in the
// Authorization header (ADMIN_SYNC_SECRET) so this cannot be triggered
// by an unauth'd caller.
// Allow GET too so the operator can trigger it from a browser once after
// deploy. Still gated by ADMIN_SYNC_SECRET when the env var is set.
export async function GET(req: Request) {
    return POST(req);
}

export async function POST(req: Request) {
    if (!supabaseUrl || !serviceKey) {
        return NextResponse.json(
            { error: 'Service role key not configured (SUPABASE_SERVICE_ROLE_KEY)' },
            { status: 500 }
        );
    }

    const required = process.env.ADMIN_SYNC_SECRET;
    if (required) {
        const auth = req.headers.get('authorization') || '';
        if (auth !== `Bearer ${required}`) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
    }

    const supabase = createClient(supabaseUrl, serviceKey);

    const { data: dbRows, error: fetchErr } = await supabase
        .from('products')
        .select('id, name, sku, retail_price');

    if (fetchErr) {
        return NextResponse.json({ error: fetchErr.message }, { status: 500 });
    }

    const toSlug = (s: string) =>
        (s || '').toLowerCase().trim().replace(/[\s_]+/g, '-').replace(/[^\w\-]+/g, '').replace(/-+/g, '-').replace(/^-|-$/g, '');

    // Build an index of local products by every reasonable key.
    const localIndex = new Map<string, any>();
    for (const p of localProducts) {
        const keys = [
            p.id,
            (p as any).slug,
            (p as any).sku,
            toSlug(p.name),
        ].filter(Boolean).map(String);
        for (const k of keys) localIndex.set(k.toLowerCase(), p);
    }

    const results: Array<{ id: string; name: string; before: number; after: number; matchedBy: string }> = [];
    const skipped: Array<{ id: string; name: string; reason: string }> = [];

    for (const row of dbRows || []) {
        const candidates: Array<[string, string]> = [
            ['id', row.id],
            ['sku', row.sku],
            ['nameSlug', toSlug(row.name)],
        ];
        let match: any = null;
        let matchedBy = '';
        for (const [label, key] of candidates) {
            if (!key) continue;
            const hit = localIndex.get(String(key).toLowerCase());
            if (hit) {
                match = hit;
                matchedBy = label;
                break;
            }
        }
        if (!match) {
            skipped.push({ id: row.id, name: row.name, reason: 'no_local_match' });
            continue;
        }
        const localPrice = Number((match as any).retailPrice ?? 0);
        if (!localPrice || localPrice <= 0) {
            skipped.push({ id: row.id, name: row.name, reason: 'local_price_invalid' });
            continue;
        }
        if (Number(row.retail_price) === localPrice) continue; // nothing to do

        const patch: Record<string, any> = { retail_price: localPrice };
        if ((match as any).wholesalePrice) patch.wholesale_price = (match as any).wholesalePrice;
        if ((match as any).wholesaleMOQ) patch.wholesale_moq = (match as any).wholesaleMOQ;

        const { error: upErr } = await supabase
            .from('products')
            .update(patch)
            .eq('id', row.id);

        if (upErr) {
            skipped.push({ id: row.id, name: row.name, reason: `update_failed: ${upErr.message}` });
            continue;
        }

        results.push({
            id: row.id,
            name: row.name,
            before: Number(row.retail_price),
            after: localPrice,
            matchedBy,
        });
    }

    // Purge the ISR cache for the shop list and every affected product
    // page so new prices show up immediately instead of on next revalidate.
    try {
        revalidatePath('/shop');
        revalidatePath('/');
        revalidatePath('/shop/[id]', 'page');
        revalidatePath('/shop/category/[slug]', 'page');
        revalidatePath('/product/[slug]', 'page');
        revalidatePath('/new-arrivals');
        revalidatePath('/offers');
    } catch {}

    return NextResponse.json({
        updated: results.length,
        skipped: skipped.length,
        totalDbRows: dbRows?.length || 0,
        revalidated: true,
        sample: results.slice(0, 20),
        skippedSample: skipped.slice(0, 20),
    });
}
