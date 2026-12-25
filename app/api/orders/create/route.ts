import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        // The orders table stores `id` as uuid, so convert any
        // human-friendly order id (e.g. "ORD-12345678") the client sends
        // into a stable uuid derived from it. We preserve the pretty id
        // in `display_id` / notes so the admin UI still shows it.
        const clientOrderId: string = body.orderId || '';
        const toUuidV5 = (seed: string): string => {
            // Deterministic uuid-like string from a seed (RFC 4122 shape).
            let h = 0x811c9dc5;
            for (let i = 0; i < seed.length; i++) {
                h ^= seed.charCodeAt(i);
                h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
            }
            const hex = h.toString(16).padStart(8, '0');
            const rand = Array.from({ length: 24 }, (_, i) => {
                const c = (seed.charCodeAt(i % seed.length) + i * 31 + h) & 0xff;
                return c.toString(16).padStart(2, '0');
            }).join('').slice(0, 24);
            return `${hex}-${rand.slice(0, 4)}-4${rand.slice(4, 7)}-8${rand.slice(7, 10)}-${rand.slice(10, 22)}`;
        };
        const looksLikeUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(clientOrderId);
        const orderUuid = looksLikeUuid ? clientOrderId : toUuidV5(clientOrderId || Date.now().toString());
        // orderId used for DB; displayId is the pretty ORD-xxxx the user sees.
        const orderId = orderUuid;
        const displayId = clientOrderId || orderUuid;
        const {
            customerName,
            customerEmail,
            customerPhone,
            shippingAddress,
            pincode,
            totalAmount,
            discountAmount = 0,
            couponCode = null,
            paymentMethod = 'whatsapp',
            mode = 'retail',
            notes = '',
            items = []
        } = body;

        if (!orderId || !customerName || !shippingAddress || !items || items.length === 0) {
            return NextResponse.json({ error: 'Missing required order fields' }, { status: 400 });
        }

        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
        const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder';
        const supabase = createClient(supabaseUrl, supabaseKey);

        const fullAddress = `${shippingAddress}${pincode && pincode !== 'N/A' && !shippingAddress.includes(pincode) ? ` (Pincode: ${pincode})` : ''}`;

        // 1. Insert order record with schema resilience
        let orderInsertError: string | null = null;
        try {
            // Keep an items snapshot on the order row as a hard fallback
            // so the admin invoice always has something to render even if
            // the separate order_items insert is blocked by RLS or schema.
            const itemsSnapshot = (items || []).map((it: any) => ({
                product_id: it.productId || it.product_id || null,
                product_name: it.productName || it.product_name || 'Product',
                variant_name: it.variantName || it.variant_name || null,
                quantity: Number(it.quantity) || 1,
                price: Number(it.price) || 0,
                subtotal: (Number(it.price) || 0) * (Number(it.quantity) || 1),
            }));

            let orderPayload: Record<string, any> = {
                id: orderId,
                customer_name: customerName,
                customer_email: customerEmail || 'customer@dinanathandsons.com',
                customer_phone: customerPhone || '',
                shipping_address: fullAddress,
                total_amount: Number(totalAmount),
                discount_amount: Number(discountAmount) || 0,
                coupon_code: couponCode || null,
                status: 'pending',
                payment_status: 'pending',
                payment_method: paymentMethod,
                type: mode,
                items_snapshot: itemsSnapshot,
                notes: [displayId !== orderUuid ? `Display ID: ${displayId}` : '', notes].filter(Boolean).join('\n') || null,
                created_at: new Date().toISOString(),
            };

            // Retry loop that strips whichever column the DB rejects,
            // so a missing items_snapshot / discount_amount / type column
            // doesn't block the order being saved.
            let lastError: any = null;
            for (let i = 0; i < 12; i++) {
                // Plain insert: the public key may add orders but not read or change them.
                const { error } = await supabase.from('orders').insert(orderPayload);
                // 23505: this order id is already saved.
                if (!error || error.code === '23505') { lastError = null; break; }
                lastError = error;
                const msg = String(error.message || '');
                const missing = msg.match(/Could not find the '([^']+)' column/i)?.[1]
                    || msg.match(/column\s+"?([a-zA-Z_][\w]*)"?\s+of relation/i)?.[1]
                    || msg.match(/column\s+([a-zA-Z_][\w]*)\s+does not exist/i)?.[1];
                if (missing && Object.prototype.hasOwnProperty.call(orderPayload, missing)) {
                    delete orderPayload[missing];
                    continue;
                }
                break;
            }
            if (lastError) {
                console.error('Order insert error:', lastError);
                orderInsertError = lastError.message;
            }
        } catch (e: any) {
            console.error('Exception writing to orders table:', e);
            orderInsertError = e?.message || String(e);
        }

        // 2. Insert order items (with schema resilience and per-column
        // fallback when Supabase rejects a column type or FK).
        let itemsInsertError: string | null = null;
        let itemsInserted = 0;
        if (items && items.length > 0) {
            const isUuid = (v: any) =>
                typeof v === 'string' &&
                /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

            const buildItems = (shape: 'full' | 'noProductId' | 'minimal') =>
                items.map((it: any) => {
                    const rawProductId = it.productId || it.product_id;
                    const safeProductId = isUuid(rawProductId) ? rawProductId : null;
                    const base: Record<string, any> = {
                        order_id: orderId,
                        product_name: it.productName || it.product_name || 'Product',
                        quantity: Number(it.quantity) || 1,
                        price: Number(it.price) || 0,
                        subtotal: (Number(it.price) || 0) * (Number(it.quantity) || 1),
                    };
                    if (shape === 'full') {
                        base.product_id = safeProductId;
                        base.variant_name = it.variantName || it.variant_name || null;
                    } else if (shape === 'noProductId') {
                        base.variant_name = it.variantName || it.variant_name || null;
                    }
                    return base;
                });

            const shapes: Array<'full' | 'noProductId' | 'minimal'> = ['full', 'noProductId', 'minimal'];
            for (const shape of shapes) {
                try {
                    const { error } = await supabase.from('order_items').insert(buildItems(shape));
                    if (!error) {
                        itemsInserted = items.length;
                        itemsInsertError = null;
                        break;
                    }
                    itemsInsertError = `[${shape}] ${error.message}`;
                    console.error('Order items insert error:', itemsInsertError);
                } catch (e: any) {
                    itemsInsertError = `[${shape}] ${e?.message || String(e)}`;
                    console.error('Exception writing to order_items table:', itemsInsertError);
                }
            }
        }

        // 3. Increment coupon usage if applied
        if (couponCode) {
            try {
                await supabase.rpc('increment_coupon_usage_by_code', { code: couponCode });
            } catch (e) {
                // Ignore coupon rpc error if not defined
            }
        }

        // 4. Send background email notification
        try {
            const siteOrigin = process.env.NEXT_PUBLIC_SITE_URL || 'https://dinanathandsons.com';
            await fetch(`${siteOrigin}/api/notifications/email`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    type: 'order',
                    orderId: orderId,
                    customerName: customerName,
                    customerEmail: customerEmail,
                    customerPhone: customerPhone,
                    shippingAddress: fullAddress,
                    totalAmount: totalAmount,
                    paymentMethod: paymentMethod,
                    items: items.map((it: any) => ({
                        product_name: it.productName || it.product_name,
                        variant_name: it.variantName || it.variant_name || null,
                        quantity: it.quantity,
                        price: it.price,
                        product_url: it.productUrl || `${siteOrigin}/shop/${it.productSlug || it.productId}`
                    }))
                })
            }).catch(err => console.warn('Email trigger notification error:', err));
        } catch (e) {
            // Ignore notification failure
        }

        return NextResponse.json({
            success: !orderInsertError,
            orderId,
            displayId,
            persisted: !orderInsertError,
            itemsInserted,
            itemsInsertError: itemsInsertError || undefined,
            error: orderInsertError || undefined,
            hint: orderInsertError || itemsInsertError
                ? 'Order could not be fully written. Likely cause: Row-Level Security policy blocks anon inserts, SUPABASE_SERVICE_ROLE_KEY not set in Vercel, or a schema mismatch (e.g. product_id FK type). Check Supabase > Auth > Policies on the orders and order_items tables.'
                : undefined,
        });
    } catch (error: any) {
        console.error('Error in /api/orders/create:', error);
        return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
    }
}
