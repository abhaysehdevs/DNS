import { Metadata } from 'next';
import { supabase } from '@/lib/supabase';
import { products as localProducts, Product } from '@/lib/data';
import { normalizeProduct } from '@/lib/slug';
import { ShopClient } from './shop-client';
import { SITE_CONFIG, getAbsoluteUrl } from '@/lib/site-config';
import { Suspense } from 'react';
import { notFound, permanentRedirect } from 'next/navigation';
import { CATEGORIES } from '@/lib/categories';

export const revalidate = 300;

export const metadata: Metadata = {
    title: 'Jewellery Tools & Workshop Equipment Catalog | Dinanath & Sons',
    description: 'Explore professional goldsmith tools, casting machinery, micromotors, and polishing supplies in Maliwara, Chandni Chowk, Delhi.',
    alternates: {
        canonical: getAbsoluteUrl('/shop'),
    },
    openGraph: {
        title: 'Jewellery Tools & Workshop Equipment Catalog | Dinanath & Sons',
        description: 'Explore professional goldsmith tools, casting machinery, micromotors, and polishing supplies in Maliwara, Chandni Chowk, Delhi.',
        url: getAbsoluteUrl('/shop'),
        type: 'website',
        siteName: 'Dinanath & Sons',
    },
    twitter: {
        card: 'summary_large_image',
        title: 'Jewellery Tools & Workshop Equipment Catalog | Dinanath & Sons',
        description: 'Explore professional goldsmith tools, casting machinery, micromotors, and polishing supplies in Maliwara, Chandni Chowk, Delhi.',
    }
};

async function getInitialProducts(): Promise<Product[]> {
    try {
        // Select only columns the grid actually needs — cuts payload size
        // and Supabase scan time significantly over SELECT *.
        const { data, error } = await supabase
            .from('products')
            .select('id,name,slug,description,retail_price,wholesale_price,wholesale_moq,image,image_url,primary_image,gallery,category,in_stock,quantity,brand,model_number,sku,variants,created_at')
            .order('created_at', { ascending: false });

        if (!error && data && data.length > 0) {
            return data.map((p: any) => normalizeProduct(p));
        }
    } catch (e) {
        console.warn('Shop SSR query failed, falling back to local dataset', e);
    }

    return localProducts.map((p: any) => normalizeProduct(p));
}

function ShopSkeleton() {
    return (
        <div className="min-h-screen bg-[#FAF9F5] pt-6 pb-20">
            <div className="container mx-auto px-3.5 sm:px-6 md:px-8">
                <div className="mb-6">
                    <div className="h-3 w-20 bg-[#E8E2D5] rounded animate-pulse mb-3" />
                    <div className="h-10 w-72 bg-[#E8E2D5] rounded animate-pulse" />
                </div>
                <div className="flex flex-col lg:flex-row gap-10 items-start">
                    <aside className="hidden lg:block w-[260px] shrink-0 space-y-3">
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="h-12 bg-white border border-[#E8E2D5] rounded-xl animate-pulse" />
                        ))}
                    </aside>
                    <main className="flex-1 min-w-0 w-full">
                        <div className="flex gap-2 overflow-hidden mb-6">
                            {[...Array(6)].map((_, i) => (
                                <div key={i} className="h-9 w-28 bg-white border border-[#E8E2D5] rounded-xl animate-pulse shrink-0" />
                            ))}
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {[...Array(12)].map((_, i) => (
                                <div key={i} className="aspect-[3/4] bg-white border border-[#E8E2D5] rounded-2xl animate-pulse" />
                            ))}
                        </div>
                    </main>
                </div>
            </div>
        </div>
    );
}

async function ShopInner() {
    const products = await getInitialProducts();
    return <ShopClient initialProducts={products} />;
}

export default async function ShopPage(props: { searchParams?: Promise<{ cat?: string; category?: string; [key: string]: string | undefined }> }) {
    if (props.searchParams) {
        const sp = await props.searchParams;
        const query = sp.cat || sp.category;
        if (query) {
            const cleanQuery = query.toLowerCase().trim();
            const matched = CATEGORIES.find(c =>
                c.slug === cleanQuery ||
                c.categoryKey.toLowerCase() === cleanQuery ||
                c.name.toLowerCase() === cleanQuery ||
                c.aliases.some(a => a.toLowerCase() === cleanQuery)
            );
            if (matched) {
                permanentRedirect(`/shop/category/${matched.slug}`);
            } else {
                notFound();
            }
        }
    }

    // Stream: shell + skeleton render immediately; ShopInner awaits the
    // Supabase query without blocking the initial HTML.
    return (
        <Suspense fallback={<ShopSkeleton />}>
            <ShopInner />
        </Suspense>
    );
}
