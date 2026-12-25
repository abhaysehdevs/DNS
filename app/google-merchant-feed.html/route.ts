import { GET as getXmlFeed } from '@/app/google-merchant-feed.xml/route';

export const dynamic = 'force-static';
export const revalidate = 14400; // 4 hours

export async function GET() {
    // Return standard Google Merchant Center XML feed
    return await getXmlFeed();
}
