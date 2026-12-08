import { NextResponse } from 'next/server';
import { getDeliveryOptions } from '@/lib/delivery';

export const dynamic = 'force-dynamic';

// Shiprocket serviceability + rate lookup. Returns the cheapest available
// courier for the pincode/weight/COD combo. Falls back to the static
// pincode-tier table when Shiprocket is unreachable or not configured.
//
// Env:
//   SHIPROCKET_EMAIL
//   SHIPROCKET_PASSWORD
//   SHIPROCKET_PICKUP_PINCODE   (your warehouse PIN; defaults to 110006 Chandni Chowk)

const PICKUP_PINCODE = process.env.SHIPROCKET_PICKUP_PINCODE || '110006';

type RateResponse = {
    pincode: string;
    shippingCost: number;
    estimatedTime: string;
    courier: string;
    provider: 'shiprocket' | 'fallback';
    serviceable: boolean;
    cod: boolean;
    message?: string;
};

let cachedToken: { token: string; expiresAt: number } | null = null;

async function getShiprocketToken(): Promise<string | null> {
    if (cachedToken && cachedToken.expiresAt > Date.now()) {
        return cachedToken.token;
    }
    const email = process.env.SHIPROCKET_EMAIL;
    const password = process.env.SHIPROCKET_PASSWORD;
    if (!email || !password) return null;

    try {
        const res = await fetch('https://apiv2.shiprocket.in/v1/external/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
        });
        if (!res.ok) return null;
        const data = await res.json();
        if (!data.token) return null;
        // Shiprocket tokens are valid for ~10 days; cache for 8 hours to be safe.
        cachedToken = { token: data.token, expiresAt: Date.now() + 8 * 60 * 60 * 1000 };
        return data.token;
    } catch {
        return null;
    }
}

function fallbackRate(pincode: string, orderValue: number): RateResponse {
    const opt = getDeliveryOptions(pincode);
    const serviceable = opt.type !== 'invalid';
    const freeShippingThreshold = 2000;
    const shippingCost = orderValue >= freeShippingThreshold && serviceable ? 0 : opt.shippingCost;
    return {
        pincode,
        shippingCost,
        estimatedTime: opt.estimatedTime || '3-5 Days',
        courier: opt.provider || 'Standard Courier',
        provider: 'fallback',
        serviceable,
        cod: serviceable,
        message: opt.message,
    };
}

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const pincode = (searchParams.get('pincode') || '').trim();
    const weight = Math.max(0.3, Number(searchParams.get('weight') || '0.5'));
    const orderValue = Math.max(0, Number(searchParams.get('value') || '0'));
    const codFlag = searchParams.get('cod') === '1' ? 1 : 0;

    if (!/^\d{6}$/.test(pincode)) {
        return NextResponse.json(
            { ...fallbackRate(pincode, orderValue), serviceable: false, message: 'Invalid Pincode' },
            { status: 200 }
        );
    }

    const token = await getShiprocketToken();
    if (!token) {
        return NextResponse.json(fallbackRate(pincode, orderValue));
    }

    try {
        const qs = new URLSearchParams({
            pickup_postcode: PICKUP_PINCODE,
            delivery_postcode: pincode,
            weight: String(weight),
            cod: String(codFlag),
            order_id: '',
        });
        const url = `https://apiv2.shiprocket.in/v1/external/courier/serviceability/?${qs.toString()}`;
        const res = await fetch(url, {
            headers: { Authorization: `Bearer ${token}` },
            // Shiprocket can be slow (~1-3s). Cache same pincode+weight for 10 min.
            next: { revalidate: 600 },
        });
        if (!res.ok) return NextResponse.json(fallbackRate(pincode, orderValue));

        const data = await res.json();
        const couriers: any[] = data?.data?.available_courier_companies || [];
        if (couriers.length === 0) {
            return NextResponse.json({
                ...fallbackRate(pincode, orderValue),
                serviceable: false,
                message: 'No courier serviceable for this pincode',
            });
        }

        // Pick the cheapest rate.
        const cheapest = couriers.reduce((min, c) =>
            Number(c.rate ?? c.freight_charge ?? Infinity) < Number(min.rate ?? min.freight_charge ?? Infinity) ? c : min
        );
        const freeShippingThreshold = 2000;
        const rawRate = Math.round(Number(cheapest.rate ?? cheapest.freight_charge ?? 0));
        const shippingCost = orderValue >= freeShippingThreshold ? 0 : rawRate;

        return NextResponse.json<RateResponse>({
            pincode,
            shippingCost,
            estimatedTime: cheapest.etd
                ? `${cheapest.etd}`
                : (cheapest.estimated_delivery_days ? `${cheapest.estimated_delivery_days} Days` : '2-5 Days'),
            courier: cheapest.courier_name || 'Shiprocket Partner',
            provider: 'shiprocket',
            serviceable: true,
            cod: Boolean(cheapest.cod === 1 || cheapest.cod === '1'),
        });
    } catch {
        return NextResponse.json(fallbackRate(pincode, orderValue));
    }
}
