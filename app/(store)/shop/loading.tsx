export default function ShopLoading() {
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
