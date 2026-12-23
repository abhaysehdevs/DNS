'use client';

import { useState, useEffect, useMemo, useRef, useCallback, Suspense } from 'react';
import { supabase } from '@/lib/supabase';
import { Product } from '@/lib/data';
import { useAppStore } from '@/lib/store';
import { translations } from '@/lib/translations';
import {
    Search, X, LayoutGrid, List,
    ChevronRight, Settings2, ChevronDown, Sparkles,
    Sliders, Compass, Wrench, Package, Droplets, Flame, Tag, Award
} from 'lucide-react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { PersonalizedRecommendations } from '@/components/personalized-grid';
import { SearchAutocomplete } from '@/components/search-autocomplete';
import { FilterSidebar } from '@/components/shop/filter-sidebar';
import { ProductGrid } from '@/components/shop/product-grid';
import { normalizeProduct } from '@/lib/slug';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';

const ALL_STORE_CATEGORIES = [
    { key: 'All', label: 'All Items', icon: LayoutGrid, aliases: ['all'] },
    { key: 'Tools', label: 'Hand Tools', icon: Sliders, aliases: ['tools', 'hand tools', 'hand-tools'] },
    { key: 'Machinery', label: 'Machinery', icon: Compass, aliases: ['machinery', 'machines', 'equipment'] },
    { key: 'Consumables', label: 'Polishing & Buffs', icon: Wrench, aliases: ['consumables', 'polishing', 'buffs', 'polishing & buffs'] },
    { key: 'Packaging', label: 'Packaging & Cards', icon: Package, aliases: ['packaging', 'cards', 'display', 'packaging & cards'] },
    { key: 'Chemicals', label: 'Cleaning & Flux', icon: Droplets, aliases: ['chemicals', 'cleaning', 'flux', 'solutions'] },
    { key: 'Bullion', label: 'Certified Bullion Packaging', icon: Award, aliases: ['bullion', 'coins', 'bars'] },
    { key: 'Casting & Metallurgy', label: 'Casting & Melting', icon: Flame, aliases: ['casting', 'metallurgy', 'casting & metallurgy', 'welding'] }
];

// Isolated in its own Suspense boundary: in a static page, everything up to the
// nearest boundary around useSearchParams() is left out of the prerendered HTML.
function UrlFilterSync({ onChange }: { onChange: (category: string, search: string) => void }) {
    const searchParams = useSearchParams();

    useEffect(() => {
        onChange(
            searchParams.get('cat') || 'All',
            searchParams.get('search') || searchParams.get('q') || ''
        );
    }, [searchParams, onChange]);

    return null;
}

export function ShopClient({ initialProducts = [] }: { initialProducts: Product[] }) {
    const { mode, language, viewedProducts, wishlist, searchHistory, recordSearch } = useAppStore();
    const t = translations[language];
    const isRetail = mode === 'retail';
    const router = useRouter();

    const allCategoryKeys = ALL_STORE_CATEGORIES.map(c => c.key);
    const initialCats = allCategoryKeys;

    // Data State - preloaded so initial server-rendered HTML contains real products and links
    const [products, setProducts] = useState<Product[]>(initialProducts);
    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState<string[]>(initialCats);

    // Filter & Search State
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [priceRange, setPriceRange] = useState(500000);
    const [minPrice, setMinPrice] = useState(0);
    const [inStockOnly, setInStockOnly] = useState(false);
    const [sortBy, setSortBy] = useState('featured');

    // UI State
    const [showFilters, setShowFilters] = useState(false);
    const [isSearchFocused, setIsSearchFocused] = useState(false);
    const [displayMode, setDisplayMode] = useState<'grid' | 'list'>('grid');

    const searchContainerRef = useRef<HTMLDivElement>(null);
    const { scrollY } = useScroll();
    const headerY = useTransform(scrollY, [0, 200], [0, -20]);

    // The server preloads products (ISR) — skip redundant client refetch on initial paint.
    // If server fetch returned empty (fallback to local), refresh once from Supabase.
    useEffect(() => {
        if (initialProducts && initialProducts.length > 0) return;
        let cancelled = false;
        (async () => {
            try {
                const { data } = await supabase.from('products').select('*');
                if (!cancelled && data && data.length > 0) {
                    setProducts(data.map((p: any) => normalizeProduct(p)));
                }
            } catch {}
        })();
        return () => { cancelled = true; };
    }, [initialProducts]);

    const syncFromUrl = useCallback((category: string, search: string) => {
        setSelectedCategory(category);
        setSearchQuery(search);
    }, []);

    // Debounced search-history recorder: once the user stops typing for
    // 800ms and the term has >=3 chars, log it as a signal for the
    // featured sort on future visits.
    useEffect(() => {
        if (!searchQuery || searchQuery.length < 3) return;
        const t = setTimeout(() => recordSearch(searchQuery), 800);
        return () => clearTimeout(t);
    }, [searchQuery, recordSearch]);

    const handleCategoryChange = (cat: string) => {
        setSelectedCategory(cat);
        router.push(cat === 'All' ? '/shop' : `/shop?cat=${cat}`, { scroll: false });
        setShowFilters(false);
    };

    const handleSearchSelect = (term: string) => {
        setSearchQuery(term);
        setIsSearchFocused(false);
    };

    const handleClearFilters = () => {
        setSelectedCategory('All');
        setSearchQuery('');
        setPriceRange(500000);
        setMinPrice(0);
        setInStockOnly(false);
        setSortBy('featured');
        router.push('/shop', { scroll: false });
    };

    const categoryCounts = useMemo(() => {
        const counts: Record<string, number> = { All: products.length };
        for (const cat of ALL_STORE_CATEGORIES) {
            if (cat.key === 'All') continue;
            let n = 0;
            for (const p of products) {
                const prodCat = (p.category || '').toLowerCase().trim();
                if (cat.aliases.some(a => prodCat.includes(a) || a.includes(prodCat))) n++;
            }
            counts[cat.key] = n;
        }
        return counts;
    }, [products]);

    const filteredProducts = useMemo(() => {
        const searchLower = searchQuery.toLowerCase();
        const selClean = selectedCategory.toLowerCase().trim();
        const catObj = selectedCategory === 'All' ? null : ALL_STORE_CATEGORIES.find(c =>
            c.key.toLowerCase() === selClean ||
            c.label.toLowerCase() === selClean ||
            c.aliases.includes(selClean)
        );
        const validAliases = catObj ? catObj.aliases : [selClean];

        const list = products.filter((product) => {
            if (searchLower && !product.name.toLowerCase().includes(searchLower)) return false;
            if (selectedCategory !== 'All') {
                const prodCat = (product.category || '').toLowerCase().trim();
                if (!validAliases.some(alias => prodCat.includes(alias) || alias.includes(prodCat))) return false;
            }
            if (isRetail && (product.retailPrice > priceRange || product.retailPrice < minPrice)) return false;
            if (inStockOnly && !product.inStock) return false;
            return true;
        });

        // Personalization scores: used when sortBy === 'featured'.
        // - Recently viewed products get a strong boost, weighted by recency.
        // - Wishlisted products get a boost.
        // - Products sharing a category with viewed/wishlisted items get a
        //   medium boost (cross-sell within the user's interest area).
        // - Products whose name/category matches any past search term get
        //   a boost per matching term.
        const viewedSet = new Set(viewedProducts);
        const wishlistSet = new Set(wishlist);
        const interestCategories = new Set<string>();
        for (const p of products) {
            if (viewedSet.has(p.id) || wishlistSet.has(p.id)) {
                if (p.category) interestCategories.add(p.category.toLowerCase().trim());
            }
        }
        const scoreOf = (p: Product): number => {
            let s = 0;
            const viewedIdx = viewedProducts.indexOf(p.id);
            if (viewedIdx !== -1) s += 100 - viewedIdx * 4; // recency weight
            if (wishlistSet.has(p.id)) s += 60;
            const cat = (p.category || '').toLowerCase().trim();
            if (interestCategories.has(cat)) s += 15;
            const hay = `${p.name} ${p.category || ''} ${(p as any).brand || ''}`.toLowerCase();
            for (const term of searchHistory) {
                if (term && hay.includes(term)) s += 8;
            }
            return s;
        };

        list.sort((a, b) => {
            if (a.inStock && !b.inStock) return -1;
            if (!a.inStock && b.inStock) return 1;
            if (sortBy === 'priceAsc') {
                const priceA = isRetail ? a.retailPrice : (a.wholesalePrice ?? 0);
                const priceB = isRetail ? b.retailPrice : (b.wholesalePrice ?? 0);
                return priceA - priceB;
            } else if (sortBy === 'priceDesc') {
                const priceA = isRetail ? a.retailPrice : (a.wholesalePrice ?? 0);
                const priceB = isRetail ? b.retailPrice : (b.wholesalePrice ?? 0);
                return priceB - priceA;
            } else if (sortBy === 'nameAsc') {
                return a.name.localeCompare(b.name);
            }
            // Featured: personalized order
            return scoreOf(b) - scoreOf(a);
        });

        return list;
    }, [products, searchQuery, selectedCategory, priceRange, minPrice, inStockOnly, sortBy, isRetail, viewedProducts, wishlist, searchHistory]);

    return (
        <div className="min-h-screen bg-surface-2 text-text-primary pt-2 sm:pt-4 md:pt-6 pb-20 selection:bg-gold-primary/30 overflow-x-hidden">
            
            <Suspense fallback={null}>
                <UrlFilterSync onChange={syncFromUrl} />
            </Suspense>

            {/* Ambient Background Glows */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <div className="absolute top-[10%] left-[-5%] w-[40vw] h-[40vw] bg-[#966E2E]/5 blur-[120px] rounded-full" />
                <div className="absolute bottom-[20%] right-[-5%] w-[40vw] h-[40vw] bg-[#966E2E]/5 blur-[120px] rounded-full" />
            </div>

            <div className="container mx-auto px-3.5 sm:px-6 md:px-8 relative z-10">
                
                {/* Breadcrumbs & Title */}
                <motion.div style={{ y: headerY }} className="mb-3 sm:mb-6">
                    <div className="flex items-center gap-1.5 mb-1.5">
                        <Link href="/" className="text-[9px] font-black uppercase tracking-[0.2em] text-text-tertiary hover:text-gold-primary transition-colors">Home</Link>
                        <ChevronRight size={10} className="text-text-tertiary" />
                        <span className="text-[9px] font-black uppercase tracking-[0.2em] text-gold-primary">Shop</span>
                    </div>

                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 sm:gap-6">
                        <div>
                            <motion.div 
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full glass-gold text-gold-primary text-[7.5px] font-black uppercase tracking-[0.18em] mb-1.5 shadow"
                            >
                                <Sparkles size={10} className="animate-pulse" /> Precision Workshop Units
                            </motion.div>
                            <h1 className="text-2xl sm:text-4xl md:text-5xl font-black tracking-tight leading-none uppercase text-text-primary">
                                Jewellery <span className="text-transparent bg-gradient-to-r from-text-primary to-gold-primary bg-clip-text">Tools & Machinery</span>
                            </h1>
                        </div>
                    </div>
                </motion.div>

                <div className="flex flex-col lg:flex-row gap-6 lg:gap-10 items-start">
                    
                    {/* Left Sticky Filters Sidebar */}
                    <aside className="hidden lg:block w-[260px] shrink-0 sticky top-36 self-start">
                        <FilterSidebar
                            categories={categories}
                            selectedCategories={[selectedCategory]}
                            onCategoryChange={handleCategoryChange}
                            priceRange={priceRange}
                            setPriceRange={setPriceRange}
                            minPrice={minPrice}
                            setMinPrice={setMinPrice}
                            isRetail={isRetail}
                            inStockOnly={inStockOnly}
                            setInStockOnly={setInStockOnly}
                            sortBy={sortBy}
                            setSortBy={setSortBy}
                            totalProductsCount={filteredProducts.length}
                            onResetAll={handleClearFilters}
                            className="bg-white border border-[#E8E2D5] rounded-2xl p-4 shadow-xs max-h-[82vh] overflow-y-auto custom-scrollbar"
                        />
                    </aside>

                    {/* Main Content Area */}
                    <main className="flex-1 min-w-0 w-full max-w-full overflow-hidden">
                        
                        {/* Search & Category Navigation */}
                        <div className="mb-4 sm:mb-6 space-y-2.5 sm:space-y-3">
                            {/* Search Input Box */}
                            <div className="hidden md:block relative z-40 bg-surface-1 border border-glass-border p-2 sm:p-2.5 rounded-xl sm:rounded-2xl shadow-lg" ref={searchContainerRef}>
                                <div className="relative h-10 sm:h-12 flex items-center">
                                    <Search className={`absolute left-3.5 sm:left-5 transition-all duration-300 ${isSearchFocused ? 'text-gold-primary scale-110' : 'text-text-tertiary'}`} size={16} />
                                    <input
                                        type="text"
                                        placeholder="Query inventory (e.g. casting, tweezers, rolling mill)..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        onFocus={() => setIsSearchFocused(true)}
                                        onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                                        className="w-full h-full bg-transparent pl-10 sm:pl-12 pr-10 text-xs font-black placeholder-text-tertiary text-text-primary focus:outline-none transition-all"
                                    />
                                    {searchQuery && (
                                        <button
                                            onClick={() => setSearchQuery('')}
                                            className="absolute right-3.5 sm:right-5 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-surface-2 border border-glass-border flex items-center justify-center text-text-tertiary hover:text-text-primary transition-all"
                                        > <X size={11} /> </button>
                                    )}
                                </div>
                                <SearchAutocomplete
                                    query={searchQuery}
                                    onSelect={handleSearchSelect}
                                    isVisible={isSearchFocused}
                                />
                            </div>

                            {/* Category Browse Row */}
                            <div className="w-full overflow-x-auto no-scrollbar scroll-smooth -mx-0.5 px-0.5 py-1">
                                <div className="flex items-center gap-1.5 sm:gap-2 min-w-max">
                                    {ALL_STORE_CATEGORIES.map((cat) => {
                                        const isSelected = selectedCategory.toLowerCase() === cat.key.toLowerCase() || 
                                                           selectedCategory.toLowerCase() === cat.label.toLowerCase() ||
                                                           cat.aliases.includes(selectedCategory.toLowerCase());
                                        const Icon = cat.icon;
                                        const count = categoryCounts[cat.key] ?? 0;
                                        return (
                                            <button
                                                key={cat.key}
                                                onClick={() => handleCategoryChange(cat.key)}
                                                className={`group flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-[10px] sm:text-[11px] font-bold tracking-wide transition-all duration-200 whitespace-nowrap active:scale-95 cursor-pointer ${
                                                    isSelected
                                                        ? 'bg-[#966E2E] text-white shadow-xs font-bold border border-[#966E2E]'
                                                        : 'bg-white hover:bg-[#FAF9F5] text-[#52525B] hover:text-[#18181B] border border-[#E8E2D5] hover:border-[#966E2E]/40'
                                                }`}
                                            >
                                                <span className={`w-4 h-4 sm:w-5 sm:h-5 rounded-lg flex items-center justify-center transition-colors ${
                                                    isSelected ? 'bg-white/20 text-white' : 'bg-[#FAF9F5] text-[#966E2E]'
                                                }`}>
                                                    <Icon size={11} />
                                                </span>
                                                <span>{cat.label}</span>
                                                <span className={`text-[8px] sm:text-[9px] px-1.5 py-0.5 rounded-md font-mono ${
                                                    isSelected ? 'bg-white/20 text-white font-bold' : 'bg-[#FAF9F5] text-[#71717A]'
                                                }`}>
                                                    {count}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Secondary Controls Bar */}
                            <div className="flex items-center justify-between gap-2 pt-0.5 px-0.5">
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => setShowFilters(true)}
                                        className="lg:hidden h-9 px-3.5 bg-[#966E2E] hover:bg-[#7D5A25] text-white rounded-lg font-bold text-[10px] tracking-wider transition-all flex items-center gap-1.5 uppercase shadow-xs active:scale-95 cursor-pointer"
                                    >
                                        <Settings2 size={12} /> Filter
                                    </button>
                                    <span className="text-[9px] font-black uppercase tracking-[0.15em] text-text-tertiary">
                                        <span className="text-text-primary">{filteredProducts.length}</span> units
                                        {selectedCategory !== 'All' && <span className="text-gold-primary ml-1.5 font-bold">· {selectedCategory}</span>}
                                    </span>
                                </div>

                                <div className="flex items-center gap-2">
                                    <div className="hidden md:flex items-center bg-surface-2 rounded-xl p-1 border border-glass-border">
                                        <button
                                            onClick={() => setDisplayMode('grid')}
                                            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${displayMode === 'grid' ? 'bg-surface-1 text-gold-primary shadow-sm border border-glass-border' : 'text-text-tertiary hover:text-text-primary'}`}
                                        > <LayoutGrid size={14} /> </button>
                                        <button
                                            onClick={() => setDisplayMode('list')}
                                            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${displayMode === 'list' ? 'bg-surface-1 text-gold-primary shadow-sm border border-glass-border' : 'text-text-tertiary hover:text-text-primary'}`}
                                        > <List size={14} /> </button>
                                    </div>

                                    <div className="relative h-9 flex items-center bg-white border border-[#E8E2D5] focus-within:border-[#966E2E] rounded-lg px-3 transition-all shadow-xs">
                                        <select
                                            value={sortBy}
                                            onChange={(e) => setSortBy(e.target.value)}
                                            className="w-full bg-transparent text-[10px] font-bold uppercase tracking-wider text-[#18181B] appearance-none cursor-pointer outline-none pr-5"
                                        >
                                            <option value="featured" className="bg-white text-[#18181B]">Featured</option>
                                            <option value="priceAsc" className="bg-white text-[#18181B]">Price: Low to High</option>
                                            <option value="priceDesc" className="bg-white text-[#18181B]">Price: High to Low</option>
                                            <option value="nameAsc" className="bg-white text-[#18181B]">Name: A to Z</option>
                                        </select>
                                        <ChevronDown size={12} className="absolute right-2.5 text-[#966E2E] pointer-events-none" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Inventory Grid */}
                        <div className="relative pb-20">
                            <ProductGrid
                                products={filteredProducts}
                                loading={loading}
                                onClearFilters={handleClearFilters}
                                displayMode={displayMode}
                            />
                        </div>

                        {/* Personalized suggestions */}
                        {selectedCategory === 'All' && !searchQuery && !loading && (
                            <div className="mt-16 pt-16 border-t border-glass-border">
                                <PersonalizedRecommendations />
                            </div>
                        )}
                    </main>
                </div>
            </div>

            {/* Mobile filters drawer */}
            <AnimatePresence>
                {showFilters && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowFilters(false)}
                            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[200]"
                        />
                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 30, stiffness: 350 }}
                            className="fixed inset-y-0 right-0 w-full sm:w-[380px] max-w-full bg-white border-l border-[#E8E2D5] z-[210] shadow-2xl flex flex-col text-[#18181B]"
                        >
                            {/* Mobile Drawer Header */}
                            <div className="p-4 sm:p-5 flex items-center justify-between border-b border-[#E8E2D5] bg-[#FAF9F5]">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-8 h-8 rounded-lg bg-[#FAF9F5] border border-[#E8E2D5] flex items-center justify-center text-[#966E2E]">
                                        <Settings2 size={16} />
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-bold text-[#18181B] uppercase tracking-wider">Catalog Filters</h3>
                                        <span className="text-[9px] text-[#966E2E] font-bold uppercase tracking-widest">
                                            {filteredProducts.length} matching units
                                        </span>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => setShowFilters(false)} 
                                    className="w-8 h-8 rounded-lg bg-white border border-[#E8E2D5] hover:border-[#966E2E] flex items-center justify-center text-[#71717A] hover:text-[#18181B] transition-all active:scale-95 cursor-pointer shadow-xs"
                                >
                                    <X size={16} />
                                </button>
                            </div>

                            {/* Mobile Drawer Body */}
                            <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-4 bg-white">
                                <FilterSidebar
                                    categories={categories}
                                    selectedCategories={[selectedCategory]}
                                    onCategoryChange={handleCategoryChange}
                                    priceRange={priceRange}
                                    setPriceRange={setPriceRange}
                                    minPrice={minPrice}
                                    setMinPrice={setMinPrice}
                                    isRetail={isRetail}
                                    inStockOnly={inStockOnly}
                                    setInStockOnly={setInStockOnly}
                                    sortBy={sortBy}
                                    setSortBy={setSortBy}
                                    totalProductsCount={filteredProducts.length}
                                    onResetAll={handleClearFilters}
                                    isMobileDrawer={true}
                                    className="bg-transparent border-none shadow-none p-0"
                                />
                            </div>

                            {/* Mobile Drawer Sticky Footer */}
                            <div className="p-4 bg-[#FAF9F5] border-t border-[#E8E2D5] flex items-center gap-3">
                                <button
                                    onClick={handleClearFilters}
                                    className="h-11 px-4 text-[10px] font-bold uppercase tracking-wider text-[#71717A] hover:text-[#18181B] transition-colors bg-white border border-[#E8E2D5] rounded-xl shrink-0 active:scale-95 cursor-pointer shadow-xs"
                                >
                                    Clear All
                                </button>
                                <button
                                    onClick={() => setShowFilters(false)}
                                    className="flex-1 h-11 bg-[#966E2E] hover:bg-[#7D5A25] text-white font-bold rounded-xl active:scale-95 transition-all shadow-sm uppercase tracking-[0.15em] text-[10px] flex items-center justify-center gap-1.5 cursor-pointer"
                                >
                                    <span>Show {filteredProducts.length} Units</span>
                                    <ChevronRight size={13} strokeWidth={2.5} />
                                </button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}
