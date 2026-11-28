/**
 * Per-product SEO metadata generator.
 *
 * Produces UNIQUE title, description, keywords, and OG image fields for every
 * product from its actual data (name, category, brand, MPN, specs, price,
 * material, size, use). Seeded by product id so output is deterministic and
 * never identical across products.
 *
 * Used both at runtime (generateMetadata fallback) and by the admin backfill.
 */

import { detectRealBrandAndMpn } from './taxonomy';

export interface SeoFields {
    meta_title: string;
    meta_description: string;
    meta_keywords: string;
    og_image_url?: string;
    canonical_url?: string;
}

interface ProductForSeo {
    id?: string;
    name?: string;
    description?: string;
    category?: string | null;
    brand?: string | null;
    sku?: string | null;
    model_number?: string | null;
    modelNumber?: string | null;
    retail_price?: number | string | null;
    retailPrice?: number | string | null;
    wholesale_price?: number | string | null;
    primaryImage?: string;
    image?: string;
    image_url?: string;
    specifications?: Record<string, any> | null;
    features?: string[] | null;
}

const BRAND_FALLBACK = 'Dinanath & Sons';
const LOCATION = 'Chandni Chowk, Delhi';

// Category → specific search-intent keywords and buyer phrases
const CATEGORY_INTENTS: Record<string, { label: string; useCases: string[]; audience: string[]; longTail: string[] }> = {
    tools: {
        label: 'Jewellery Hand Tools',
        useCases: ['stone setting', 'wire forming', 'ring sizing', 'bench assembly', 'filing & finishing'],
        audience: ['goldsmiths', 'jewellery students', 'bench jewellers', 'repair workshops'],
        longTail: ['buy jewellery tools online India', 'goldsmith tools wholesale Delhi', 'precision bench tools', 'karigar tools Chandni Chowk'],
    },
    machinery: {
        label: 'Jewellery Machinery',
        useCases: ['polishing', 'casting', 'melting', 'rolling', 'engraving', 'dust collection'],
        audience: ['manufacturing units', 'casting houses', 'jewellery exporters', 'workshop owners'],
        longTail: ['jewellery making machine price India', 'workshop machinery Delhi', 'manufacturing jewellery equipment supplier', 'B2B machinery pan-India delivery'],
    },
    consumables: {
        label: 'Polishing, Buffs & Consumables',
        useCases: ['high-gloss polishing', 'satin finish', 'pre-polish', 'buff mounting'],
        audience: ['polishers', 'finishing operators', 'production units'],
        longTail: ['polishing buffs wholesale', 'jewellery polishing wheels India', 'bench polish compound supplier'],
    },
    chemicals: {
        label: 'Cleaning Chemicals & Flux',
        useCases: ['ultrasonic cleaning', 'oxide removal', 'soldering flux', 'bullion pickling'],
        audience: ['polishing stations', 'casting houses', 'refining labs'],
        longTail: ['jewellery ultrasonic cleaning solution', 'citric acid pickle jewellery', 'boric acid soldering flux India'],
    },
    packaging: {
        label: 'Jewellery Packaging & Display',
        useCases: ['retail display', 'gift packaging', 'certification packs', 'exhibition display'],
        audience: ['retail jewellers', 'showroom owners', 'exhibition traders'],
        longTail: ['jewellery packaging boxes wholesale', 'display cards and pouches India', 'certificate packaging bullion'],
    },
    bullion: {
        label: 'Certified Bullion Packaging',
        useCases: ['bullion certification', 'bar protection', 'coin presentation', 'hallmarked display'],
        audience: ['bullion traders', 'exchange houses', 'certified refiners'],
        longTail: ['hallmarked bullion packaging', 'gold bar case', 'certified silver coin pack India'],
    },
    'casting & metallurgy': {
        label: 'Casting & Metallurgy',
        useCases: ['investment casting', 'alloy melting', 'granulation', 'ingot pouring'],
        audience: ['casting houses', 'manufacturing units', 'bench smiths'],
        longTail: ['lost wax casting equipment India', 'crucible melting furnace', 'jewellery alloy supplies Delhi'],
    },
};

function normalizeCategory(cat?: string | null): keyof typeof CATEGORY_INTENTS | 'tools' {
    const c = (cat || '').toLowerCase().trim();
    if (!c) return 'tools';
    if (c.includes('machin')) return 'machinery';
    if (c.includes('polish') || c.includes('buff') || c.includes('consum')) return 'consumables';
    if (c.includes('chem') || c.includes('clean') || c.includes('flux') || c.includes('solut')) return 'chemicals';
    if (c.includes('pack') || c.includes('display') || c.includes('card')) return 'packaging';
    if (c.includes('bull') || c.includes('coin') || c.includes('bar')) return 'bullion';
    if (c.includes('cast') || c.includes('metal')) return 'casting & metallurgy';
    return 'tools';
}

// Deterministic PRNG from product id, so template variants are stable per product
function seedFrom(id: string): number {
    let h = 0;
    for (let i = 0; i < id.length; i++) h = ((h << 5) - h) + id.charCodeAt(i) | 0;
    return Math.abs(h);
}

function pick<T>(arr: T[], seed: number, offset = 0): T {
    return arr[(seed + offset) % arr.length];
}

function trunc(s: string, max: number): string {
    s = s.replace(/\s+/g, ' ').trim();
    if (s.length <= max) return s;
    const cut = s.slice(0, max - 1);
    const last = cut.lastIndexOf(' ');
    return (last > max * 0.6 ? cut.slice(0, last) : cut).replace(/[.,;:]$/, '') + '…';
}

function extractSpecHighlights(p: ProductForSeo): string[] {
    const out: string[] = [];
    const specs = p.specifications || {};
    const keys = ['material', 'size', 'length', 'diameter', 'weight', 'capacity', 'voltage', 'power', 'rpm', 'finish', 'type', 'grade'];
    for (const k of keys) {
        const direct = specs[k];
        if (direct && String(direct).trim()) {
            out.push(`${capitalize(k)}: ${String(direct).trim()}`);
        } else {
            const matchKey = Object.keys(specs).find(x => x.toLowerCase() === k || x.toLowerCase().includes(k));
            if (matchKey && specs[matchKey] && String(specs[matchKey]).trim()) {
                out.push(`${capitalize(k)}: ${String(specs[matchKey]).trim()}`);
            }
        }
        if (out.length >= 3) break;
    }
    return out;
}

function capitalize(s: string): string {
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

function cleanProductName(name: string): string {
    return (name || '').replace(/\s+/g, ' ').trim();
}

const TITLE_TEMPLATES = [
    (n: string, b: string, c: string) => `${n} — ${c} | ${b}`,
    (n: string, b: string, c: string) => `Buy ${n} Online | ${b} ${c}`,
    (n: string, b: string, c: string) => `${n} | ${c} Supplier ${LOCATION}`,
    (n: string, b: string, c: string) => `${n} | ${b} Workshop ${c}`,
    (n: string, b: string, c: string) => `${n} for Professional Use | ${b}`,
];

const DESC_TEMPLATES = [
    (n: string, c: string, uses: string, aud: string, extras: string) =>
        `${n} from ${BRAND_FALLBACK} for ${uses}. Trusted by ${aud} across India.${extras} Fast dispatch from ${LOCATION}.`,
    (n: string, c: string, uses: string, aud: string, extras: string) =>
        `Professional-grade ${n} built for ${uses}.${extras} Preferred choice of ${aud}. Pan-India delivery from ${BRAND_FALLBACK}, ${LOCATION}.`,
    (n: string, c: string, uses: string, aud: string, extras: string) =>
        `Shop ${n} online at ${BRAND_FALLBACK}. Ideal for ${uses}.${extras} GST invoice, bulk pricing, and reliable shipping to ${aud} nationwide.`,
    (n: string, c: string, uses: string, aud: string, extras: string) =>
        `${n} — ${c} selected for ${uses}.${extras} Available for retail and wholesale buyers from ${LOCATION}.`,
];

export function generateProductSeo(product: ProductForSeo): SeoFields {
    const name = cleanProductName(product.name || 'Jewellery Tool');
    const catKey = normalizeCategory(product.category);
    const intent = CATEGORY_INTENTS[catKey] || CATEGORY_INTENTS.tools;
    const brandInfo = detectRealBrandAndMpn(name, product.brand, product.sku);
    const brand = brandInfo.brand && brandInfo.brand !== 'Dinanath & Sons' ? brandInfo.brand : BRAND_FALLBACK;

    const id = product.id || name;
    const seed = seedFrom(id);

    const useCase = pick(intent.useCases, seed, 0);
    const useCase2 = pick(intent.useCases, seed, 3);
    const audience = pick(intent.audience, seed, 1);
    const longTail = pick(intent.longTail, seed, 2);
    const longTail2 = pick(intent.longTail, seed, 4);

    // Title — rotate template per product, enforce ~55-65 chars
    let title = pick(TITLE_TEMPLATES, seed)(name, brand, intent.label);
    if (title.length > 65) title = `${trunc(name, 44)} | ${BRAND_FALLBACK}`;
    if (title.length < 30) title = `${name} | ${intent.label} | ${BRAND_FALLBACK}`;

    // Spec highlights to differentiate description
    const specBits = extractSpecHighlights(product);
    const extras = specBits.length > 0 ? ` ${specBits.slice(0, 2).join(' · ')}.` : '';

    const uses = `${useCase} and ${useCase2}`;
    let description = pick(DESC_TEMPLATES, seed)(name, intent.label, uses, audience, extras);
    description = trunc(description, 158);
    if (description.length < 100) {
        description = trunc(`${description} Ideal for ${audience}. ${longTail}.`, 158);
    }

    // Keywords — mix product-specific, category long-tail, brand, location
    const kwSet = new Set<string>();
    kwSet.add(name.toLowerCase());
    if (brandInfo.brand && brandInfo.identifierExists) kwSet.add(brandInfo.brand.toLowerCase());
    if (brandInfo.mpn) kwSet.add(brandInfo.mpn.toLowerCase());
    kwSet.add(intent.label.toLowerCase());
    kwSet.add(longTail);
    kwSet.add(longTail2);
    kwSet.add(`${useCase} tools`);
    kwSet.add(`${name.toLowerCase()} price`);
    kwSet.add(`${name.toLowerCase()} online India`);
    kwSet.add(`buy ${name.toLowerCase()} ${LOCATION.toLowerCase()}`);
    kwSet.add(`jewellery tools ${LOCATION.toLowerCase()}`);
    const specs = product.specifications || {};
    for (const [k, v] of Object.entries(specs)) {
        if (!v) continue;
        const sv = String(v).trim().toLowerCase();
        if (sv.length > 1 && sv.length < 40) kwSet.add(`${name.toLowerCase()} ${sv}`);
        if (kwSet.size > 12) break;
    }

    const keywords = Array.from(kwSet)
        .filter(k => k && k.length > 2)
        .slice(0, 10)
        .join(', ');

    const img = product.primaryImage || product.image || product.image_url || '';
    const og_image_url = img && !img.startsWith('/placeholder') ? img : undefined;

    return {
        meta_title: title,
        meta_description: description,
        meta_keywords: keywords,
        og_image_url,
    };
}

/**
 * Return SEO fields, preferring any existing (admin-authored) values and
 * filling empties from the generator. Safe to call in generateMetadata.
 */
export function withGeneratedSeoFallback(product: ProductForSeo & Partial<SeoFields> & Record<string, any>): SeoFields {
    const gen = generateProductSeo(product);
    return {
        meta_title: (product.meta_title || product.seo_title || gen.meta_title).trim(),
        meta_description: (product.meta_description || product.seo_description || gen.meta_description).trim(),
        meta_keywords: (product.meta_keywords || product.seo_keywords || gen.meta_keywords).trim(),
        og_image_url: product.og_image_url || gen.og_image_url,
        canonical_url: product.canonical_url,
    };
}
