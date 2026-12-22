import { NextResponse } from 'next/server';
import { normalizePhone, verifyPhoneOtp } from '@/lib/phone-auth';
import { createClient } from '@supabase/supabase-js';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { phone, otp, name } = body;

        if (!phone || typeof otp !== 'string' || !otp.trim()) {
            return NextResponse.json({ error: 'Phone number and OTP code are required' }, { status: 400 });
        }

        const cleanPhone = normalizePhone(phone);
        if (!cleanPhone) {
            return NextResponse.json({ error: 'Please enter a valid phone number' }, { status: 400 });
        }

        // 1. Verify OTP against the durable store
        const verification = await verifyPhoneOtp(cleanPhone, otp);

        if (!verification.valid) {
            return NextResponse.json({ error: verification.reason }, { status: 400 });
        }

        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
        const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder';
        const supabase = createClient(supabaseUrl, supabaseKey);

        const syntheticEmail = `${cleanPhone.replace('+', '')}@phone.dinanathandsons.com`;
        const customerName = name?.trim() || `Customer ${cleanPhone.slice(-4)}`;
        const userId = 'usr_' + cleanPhone.replace('+', '');

        // 2. Check or create customer in profiles table if available
        try {
            await supabase.from('profiles').upsert({
                id: userId,
                phone: cleanPhone,
                full_name: customerName,
                updated_at: new Date().toISOString()
            }, { onConflict: 'id' });
        } catch (e) {
            // Non-blocking if profiles table has specific constraints
        }

        const userObj = {
            id: userId,
            email: syntheticEmail,
            name: customerName,
            phone: cleanPhone,
            created_at: new Date().toISOString()
        };

        return NextResponse.json({
            success: true,
            user: userObj
        });
    } catch (error: any) {
        console.error('Verify phone OTP error:', error);
        return NextResponse.json({ error: 'Verification failed' }, { status: 500 });
    }
}
