// Server-only. OTP state lives in Supabase (see supabase/migrations/20261222000000_phone_otps.sql)
// because send and verify can run on different server instances.
import { createClient } from '@supabase/supabase-js';

/** Returns the number as +<country><number>, or null if it is not a plausible phone number. */
export function normalizePhone(input: unknown): string | null {
    if (typeof input !== 'string') return null;

    let phone = input.replace(/[\s-]/g, '');
    if (!phone.startsWith('+')) {
        if (phone.length === 10) phone = '+91' + phone;
        else if (phone.startsWith('91')) phone = '+' + phone;
        else phone = '+91' + phone;
    }

    // Digits only, so one number cannot be spelled several ways to dodge rate limits.
    if (phone.startsWith('+91')) return /^\+91\d{10}$/.test(phone) ? phone : null;
    return /^\+[1-9]\d{9,14}$/.test(phone) ? phone : null;
}

export function generateOtp(): string {
    const range = 900000;
    // Reject the top of the uint32 range to avoid modulo bias.
    const limit = Math.floor(0x100000000 / range) * range;
    const buffer = new Uint32Array(1);
    do {
        crypto.getRandomValues(buffer);
    } while (buffer[0] >= limit);
    return String(100000 + (buffer[0] % range));
}

function getConfig() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    // No anon-key fallback: the OTP tables are closed to everything but the service role.
    if (!url || !serviceKey) {
        throw new Error('Phone auth needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
    }
    return { url, serviceKey };
}

function getClient() {
    const { url, serviceKey } = getConfig();
    return createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
}

// Keyed hash, so neither codes nor IP addresses are stored in readable form.
async function hmac(value: string): Promise<string> {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
        'raw',
        encoder.encode(getConfig().serviceKey),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign']
    );
    const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(value));
    return Array.from(new Uint8Array(signature), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/** Stores a new code if rate limits allow. `retryAfter` is 0 on success, else seconds to wait. */
export async function requestPhoneOtp(phone: string, ip: string, otp: string): Promise<{ retryAfter: number }> {
    const { data, error } = await getClient().rpc('request_phone_otp', {
        p_phone: phone,
        p_ip_hash: await hmac(`ip:${ip}`),
        p_code_hash: await hmac(`otp:${phone}:${otp}`),
    });
    if (error || typeof data !== 'number') {
        throw new Error(`request_phone_otp failed: ${error?.message ?? 'unexpected response'}`);
    }
    return { retryAfter: data };
}

const VERIFY_FAILURES: Record<string, string> = {
    missing: 'No verification code requested for this number or code expired.',
    expired: 'Verification code has expired. Please request a new code.',
    locked: 'Too many incorrect attempts. Please request a new code.',
    incorrect: 'Incorrect verification code. Please check and re-enter.',
};

export async function verifyPhoneOtp(phone: string, otp: string): Promise<{ valid: boolean; reason?: string }> {
    const { data, error } = await getClient().rpc('verify_phone_otp', {
        p_phone: phone,
        p_code_hash: await hmac(`otp:${phone}:${otp.trim()}`),
    });
    if (error) throw new Error(`verify_phone_otp failed: ${error.message}`);
    if (data === 'ok') return { valid: true };
    return { valid: false, reason: VERIFY_FAILURES[data as string] ?? 'Invalid verification code' };
}
