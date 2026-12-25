import { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import Link from 'next/link';
import { CATEGORIES, getCategoryBySlug } from '@/lib/categories';
import { products as localProducts, Product } from '@/lib/data';
import { supabase } from '@/lib/supabase';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { ProductCard } from '@/components/product-card';
import { normalizeProduct } from '@/lib/slug';
import { ChevronRight, Wrench, Truck, Package } from 'lucide-react';
import { SITE_CONFIG, getAbsoluteUrl } from '@/lib/site-config';

export const dynamicParams = true;
export const revalidate = 14400; // 4 hours

export async function generateStaticParams() {
    const slugs = new Set<string>();
    CATEGORIES.forEach(cat => {
        slugs.add(cat.slug);
    });
    return Array.from(slugs).map(slug => ({ slug }));
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const params = await props.params;
    const cat = getCategoryBySlug(params.slug);

    if (!cat) {
        return {
            title: 'Category Not Found | Dinanath & Sons',
            robots: {
                index: false,
                follow: false,
            }
        };
    }

    const canonicalUrl = getAbsoluteUrl(`/shop/category/${cat.slug}`);
    const fullTitle = `${cat.seoTitle} | Dinanath & Sons`;

    return {
        title: fullTitle,
        description: cat.seoDescription,
        alternates: {
            canonical: canonicalUrl,
        },
        openGraph: {
            title: fullTitle,
            description: cat.seoDescription,
            url: canonicalUrl,
            siteName: SITE_CONFIG.businessName,
            type: 'website',
            images: [
                {
                    url: getAbsoluteUrl('/og-image.jpg'),
                    width: 1200,
                    height: 630,
                    alt: `${cat.name} - ${SITE_CONFIG.businessName}`,
                }
            ],
        },
        twitter: {
            card: 'summary_large_image',
            title: fullTitle,
            description: cat.seoDescription,
            images: [getAbsoluteUrl('/og-image.jpg')],
        }
    };
}

async function getCategoryProducts(categoryKey: string): Promise<Product[]> {
    try {
        const { data, error } = await supabase
            .from('products')
            .select('*')
            .eq('category', categoryKey);

        if (!error && data && data.length > 0) {
            return data.map(p => normalizeProduct(p));
        }
    } catch (e) {
        console.warn('DB query failed for category, using fallback', e);
    }

    // Fallback to local catalog
    return localProducts
        .filter(p => p.category.toLowerCase() === categoryKey.toLowerCase())
        .map(p => normalizeProduct(p));
}

export default async function CategoryPage(props: { params: Promise<{ slug: string }> }) {
    const params = await props.params;
    const cat = getCategoryBySlug(params.slug);

    if (!cat) {
        notFound();
    }

    // GSC Fix: If accessed via alias (e.g. /shop/category/tools), 301 redirect to canonical slug /shop/category/hand-tools
    const requestedCatSlug = decodeURIComponent(params.slug || '').trim().toLowerCase();
    const canonicalCatSlug = (cat.slug || '').trim().toLowerCase();
    if (canonicalCatSlug && requestedCatSlug !== canonicalCatSlug) {
        permanentRedirect(`/shop/category/${cat.slug}`);
    }

    const products = await getCategoryProducts(cat.categoryKey);
    const inStockCount = products.filter(p => p.inStock).length;

    const breadcrumbSchema = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {
                "@type": "ListItem",
                "position": 1,
                "name": "Home",
                "item": SITE_CONFIG.baseUrl
            },
            {
                "@type": "ListItem",
                "position": 2,
                "name": "Shop",
                "item": getAbsoluteUrl('/shop')
            },
            {
                "@type": "ListItem",
                "position": 3,
                "name": cat.name,
                "item": getAbsoluteUrl(`/shop/category/${cat.slug}`)
            }
        ]
    };

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
            />

            <div className="min-h-screen bg-[#FAF9F5] text-[#18181B] pt-2 sm:pt-4 md:pt-6 pb-20 selection:bg-[#966E2E]/20">
                <div className="max-w-[1400px] mx-auto px-3.5 sm:px-6 md:px-12">
                    {/* Visual Breadcrumbs */}
                    <div className="mb-3 sm:mb-6">
                        <Breadcrumbs
                            items={[
                                { label: 'Shop', href: '/shop' },
                                { label: cat.name }
                            ]}
                        />
                    </div>

                    {/* Category Header with Single H1 */}
                    <header className="mb-12 bg-white border border-[#E8E2D5] rounded-2xl p-8 md:p-12 relative overflow-hidden shadow-sm">
                        <div className="max-w-3xl relative z-10">
                            <span className="text-[10px] font-mono font-bold text-[#966E2E] uppercase tracking-[0.3em] block mb-3">
                                Official Category Catalog • Dinanath & Sons
                            </span>
                            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold font-display text-[#18181B] uppercase tracking-wide mb-4 leading-tight">
                                {cat.h1}
                            </h1>
                            <p className="text-sm md:text-base text-[#52525B] font-medium leading-relaxed mb-6">
                                {cat.description}
                            </p>
                            <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-[#71717A]">
                                <div className="flex items-center gap-1.5 text-[#966E2E]">
                                    <Wrench size={14} /> Goldsmith Workshop Supplies
                                </div>
                                <div className="h-3 w-px bg-[#E8E2D5]" />
                                <div className="flex items-center gap-1.5">
                                    <Truck size={14} /> Pan-India Dispatch from Chandni Chowk
                                </div>
                                <div className="h-3 w-px bg-[#E8E2D5]" />
                                <div className="flex items-center gap-1.5 text-[#18181B] font-bold">
                                    <Package size={14} /> {inStockCount} In Stock ({products.length} Listed)
                                </div>
                            </div>
                        </div>
                    </header>

                    {/* Category Products Grid */}
                    <section className="mb-20">
                        <div className="flex items-center justify-between mb-8 pb-4 border-b border-[#E8E2D5]">
                            <h2 className="text-lg md:text-xl font-bold font-display uppercase tracking-wider text-[#18181B]">
                                Available {cat.name} ({products.length})
                            </h2>
                            <span className="text-[10px] font-mono text-[#71717A] uppercase">
                                Direct Workshop Inventory
                            </span>
                        </div>

                        {products.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 md:gap-8">
                                {products.map((product) => (
                                    <ProductCard key={product.id} product={product} large />
                                ))}
                            </div>
                        ) : (
                            <div className="py-20 text-center bg-white rounded-2xl border border-[#E8E2D5] shadow-sm">
                                <p className="text-sm text-[#71717A] mb-4">No products found in this category currently.</p>
                                <Link href="/shop" className="text-xs text-[#966E2E] font-bold uppercase tracking-wider">
                                    View Full Inventory
                                </Link>
                            </div>
                        )}
                    </section>

                    {/* Cross-Category Internal Links (Real Crawlable <a> Tags) */}
                    <section className="bg-white border border-[#E8E2D5] rounded-2xl p-8 shadow-sm">
                        <h3 className="text-sm font-bold uppercase tracking-widest text-[#18181B] mb-6">
                            Explore Related Jewellery Making Categories
                        </h3>
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                            {CATEGORIES.filter(c => c.slug !== cat.slug).map(c => (
                                <Link
                                    key={c.slug}
                                    href={`/shop/category/${c.slug}`}
                                    className="p-3.5 rounded-xl bg-[#FAF9F5] hover:bg-[#F3EFE6] border border-[#E8E2D5] hover:border-[#966E2E]/50 text-left transition-all group"
                                >
                                    <h4 className="text-xs font-bold text-[#18181B] group-hover:text-[#966E2E] transition-colors mb-1">
                                        {c.name}
                                    </h4>
                                    <p className="text-[9px] text-[#71717A] line-clamp-2">
                                        {c.subtitle}
                                    </p>
                                </Link>
                            ))}
                        </div>
                    </section>
                </div>
            </div>
        </>
    );
}
