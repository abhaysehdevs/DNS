// Redirects the admin panel saves in the "redirects" table (for example when a
// product slug changes). next.config.ts reads them at build time, so they cost
// nothing per visit and take effect on the next deploy.

type Redirect = { source: string; destination: string; permanent: boolean; has?: unknown };

// next.config "source" is a pattern, so only accept plain paths.
const PLAIN_PATH = /^\/[a-z0-9\-_/]*$/i;

export async function fetchSavedRedirects(): Promise<Redirect[]> {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) return [];

    try {
        const res = await fetch(`${url}/rest/v1/redirects?select=source_path,destination_path`, {
            headers: { apikey: key },
            signal: AbortSignal.timeout(10000),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const rows: { source_path: string; destination_path: string }[] = await res.json();
        return rows
            .filter((r) => PLAIN_PATH.test(r.source_path) && PLAIN_PATH.test(r.destination_path))
            .map((r) => ({ source: r.source_path, destination: r.destination_path, permanent: true }));
    } catch (err) {
        // A missing redirect is better than a failed deploy.
        console.warn('Could not load saved redirects:', err);
        return [];
    }
}

/**
 * Combines saved redirects with the ones written in next.config.ts. Saved ones
 * are newer, so they win. Chains are collapsed to one hop and loops dropped.
 */
export function mergeRedirects<T extends Redirect>(fixed: T[], saved: Redirect[]): Redirect[] {
    const savedSources = new Set(saved.map((r) => r.source));
    const liveAgain = new Set(saved.map((r) => r.destination));
    // Pattern and query-string rules are passed through untouched.
    const kept = fixed.filter(
        (r) => r.has || (!savedSources.has(r.source) && !liveAgain.has(r.source)),
    );
    const all: Redirect[] = [...saved, ...kept];
    const next = new Map(all.filter((r) => !r.has).map((r) => [r.source, r.destination]));

    return all.flatMap((r) => {
        if (r.has) return [r];
        const seen = new Set([r.source]);
        let destination = r.destination;
        while (next.has(destination) && !seen.has(destination)) {
            seen.add(destination);
            destination = next.get(destination)!;
        }
        return seen.has(destination) ? [] : [{ ...r, destination }];
    });
}
