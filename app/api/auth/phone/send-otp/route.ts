import { NextResponse } from 'next/server';
import { generateOtp, normalizePhone, requestPhoneOtp } from '@/lib/phone-auth';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { phone } = body;

        const cleanPhone = normalizePhone(phone);
        if (!cleanPhone) {
            return NextResponse.json({ error: 'Please enter a valid phone number' }, { status: 400 });
        }

        const raw10Digit = cleanPhone.slice(-10);
        const otp = generateOtp();

        // cf-connecting-ip is set by Cloudflare; the others cover other hosts and local dev.
        const ip = req.headers.get('cf-connecting-ip')
            || req.headers.get('x-real-ip')
            || req.headers.get('x-forwarded-for')?.split(',')[0].trim()
            || 'unknown';

        const { retryAfter } = await requestPhoneOtp(cleanPhone, ip, otp);
        if (retryAfter > 0) {
            return NextResponse.json(
                { error: 'Too many code requests. Please wait before trying again.', retryAfter },
                { status: 429, headers: { 'Retry-After': String(retryAfter) } }
            );
        }

        let sentViaSms = false;
        let providerError: string | null = null;

        // 1. FAST2SMS Integration (Instant Free/Paid SMS for India)
        const fast2smsKey = process.env.FAST2SMS_API_KEY;
        if (fast2smsKey && cleanPhone.startsWith('+91')) {
            try {
                // Primary: Fast2SMS Quick OTP API (GET)
                const getUrl = `https://www.fast2sms.com/dev/bulkV2?authorization=${encodeURIComponent(fast2smsKey)}&route=otp&variables_values=${encodeURIComponent(otp)}&flash=0&numbers=${encodeURIComponent(raw10Digit)}`;
                const res = await fetch(getUrl, {
                    method: 'GET',
                    headers: { 'cache-control': 'no-cache' }
                });

                const data = await res.json();
                if (data.return === true || (data.status_code && data.status_code === 200)) {
                    sentViaSms = true;
                    console.log(`[Fast2SMS] OTP successfully dispatched to ${raw10Digit}:`, data);
                } else {
                    if (data.status_code === 996) {
                        providerError = "Fast2SMS requires 1-time Website Verification: In your Fast2SMS dashboard, click 'Smart OTP' on the left menu and add 'dinanathandsons.com' to enable live SMS.";
                    } else if (data.message) {
                        providerError = typeof data.message === 'string' ? data.message : data.message[0];
                    }
                    console.warn('[Fast2SMS Notice]:', data);
                }
            } catch (e: any) {
                console.warn('[Fast2SMS Error]:', e?.name);
            }
        }

        // 2. TWILIO Integration (Global SMS)
        const twilioSid = process.env.TWILIO_ACCOUNT_SID;
        const twilioToken = process.env.TWILIO_AUTH_TOKEN;
        const twilioPhone = process.env.TWILIO_PHONE_NUMBER;

        if (!sentViaSms && twilioSid && twilioToken && twilioPhone) {
            try {
                const twilioUrl = `https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`;
                const params = new URLSearchParams();
                params.append('To', cleanPhone);
                params.append('From', twilioPhone);
                params.append('Body', `Your Dinanath & Sons verification code is ${otp}. Valid for 10 minutes.`);

                const res = await fetch(twilioUrl, {
                    method: 'POST',
                    headers: {
                        'Authorization': 'Basic ' + Buffer.from(`${twilioSid}:${twilioToken}`).toString('base64'),
                        'Content-Type': 'application/x-www-form-urlencoded'
                    },
                    body: params.toString()
                });

                if (res.ok) {
                    sentViaSms = true;
                    console.log(`[Twilio] OTP successfully dispatched to ${cleanPhone}`);
                }
            } catch (e) {
                console.warn('[Twilio Error]:', e);
            }
        }

        if (!sentViaSms && providerError) {
            return NextResponse.json({
                success: false,
                error: providerError,
                sentViaSms: false
            }, { status: 400 });
        }

        if (!sentViaSms) {
            return NextResponse.json({
                success: false,
                error: 'Could not send the verification code. Please try again later.',
                sentViaSms: false
            }, { status: 502 });
        }

        return NextResponse.json({
            success: true,
            message: `Verification code dispatched to ${cleanPhone}`,
            sentViaSms
        });
    } catch (error: any) {
        console.error('Send phone OTP error:', error);
        return NextResponse.json({ error: 'Failed to send OTP' }, { status: 500 });
    }
}
