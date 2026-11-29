'use client';

import { useEffect, useState } from 'react';
import { Smartphone, Download, X, Check, Share2 } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

/**
 * Admin PWA bootstrap:
 *   - Injects the admin-scoped manifest link into <head>.
 *   - Registers the admin service worker.
 *   - Surfaces an "Install App" prompt on Android (beforeinstallprompt) and an
 *     iOS instruction card (Safari doesn't fire beforeinstallprompt, so users
 *     must use Share → Add to Home Screen).
 */
export function AdminPwa() {
    const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
    const [isIos, setIsIos] = useState(false);
    const [isStandalone, setIsStandalone] = useState(false);
    const [showIosHint, setShowIosHint] = useState(false);
    const [installed, setInstalled] = useState(false);

    useEffect(() => {
        if (typeof document === 'undefined') return;

        // Inject admin-scoped manifest link
        let link = document.querySelector('link[rel="manifest"][data-dns-admin]') as HTMLLinkElement | null;
        if (!link) {
            link = document.createElement('link');
            link.rel = 'manifest';
            link.href = '/admin-manifest.webmanifest';
            link.setAttribute('data-dns-admin', 'true');
            document.head.appendChild(link);
        }

        // iOS-specific meta for home-screen app
        const metas = [
            { name: 'apple-mobile-web-app-capable', content: 'yes' },
            { name: 'apple-mobile-web-app-status-bar-style', content: 'default' },
            { name: 'apple-mobile-web-app-title', content: 'DNS Admin' },
            { name: 'theme-color', content: '#966E2E' },
        ];
        for (const m of metas) {
            if (!document.querySelector(`meta[name="${m.name}"][data-dns-admin]`)) {
                const el = document.createElement('meta');
                el.name = m.name;
                el.content = m.content;
                el.setAttribute('data-dns-admin', 'true');
                document.head.appendChild(el);
            }
        }

        // Register service worker
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker
                .register('/admin-sw.js', { scope: '/admin' })
                .catch((err) => console.warn('Admin SW registration failed', err));
        }

        // Platform detection
        const ua = navigator.userAgent;
        const iosDevice = /iPad|iPhone|iPod/.test(ua) && !(window as any).MSStream;
        const standalone =
            window.matchMedia('(display-mode: standalone)').matches ||
            (window.navigator as any).standalone === true;
        setIsIos(iosDevice);
        setIsStandalone(standalone);

        // Android install prompt
        const onBeforeInstall = (e: Event) => {
            e.preventDefault();
            setDeferredPrompt(e as BeforeInstallPromptEvent);
        };
        window.addEventListener('beforeinstallprompt', onBeforeInstall);

        const onInstalled = () => {
            setInstalled(true);
            setDeferredPrompt(null);
        };
        window.addEventListener('appinstalled', onInstalled);

        return () => {
            window.removeEventListener('beforeinstallprompt', onBeforeInstall);
            window.removeEventListener('appinstalled', onInstalled);
        };
    }, []);

    const handleInstall = async () => {
        if (deferredPrompt) {
            await deferredPrompt.prompt();
            const choice = await deferredPrompt.userChoice;
            if (choice.outcome === 'accepted') setInstalled(true);
            setDeferredPrompt(null);
            return;
        }
        if (isIos) setShowIosHint(true);
    };

    if (isStandalone || installed) return null;

    const canOfferInstall = !!deferredPrompt || isIos;
    if (!canOfferInstall) return null;

    return (
        <>
            <button
                onClick={handleInstall}
                className="fixed bottom-4 right-4 z-[90] flex items-center gap-2 bg-[#966E2E] hover:bg-[#7D5A25] text-white px-4 py-2.5 rounded-full shadow-lg text-xs font-bold uppercase tracking-wider transition-all active:scale-95"
                title="Install Dinanath & Sons Admin as an app"
            >
                <Download size={14} />
                Install App
            </button>

            {showIosHint && isIos && (
                <div className="fixed inset-0 z-[200] flex items-end justify-center bg-black/40 backdrop-blur-sm p-4" onClick={() => setShowIosHint(false)}>
                    <div className="w-full max-w-sm bg-white rounded-2xl p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-2">
                                <div className="w-10 h-10 rounded-xl bg-[#966E2E]/10 border border-[#966E2E]/20 flex items-center justify-center text-[#966E2E]">
                                    <Smartphone size={20} />
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-[#18181B]">Install on iPhone</h3>
                                    <p className="text-[10px] text-[#71717A] uppercase tracking-wider">Safari required</p>
                                </div>
                            </div>
                            <button onClick={() => setShowIosHint(false)} className="p-1 text-[#71717A] hover:text-[#18181B]">
                                <X size={18} />
                            </button>
                        </div>
                        <ol className="space-y-3 text-xs text-[#52525B]">
                            <li className="flex gap-3">
                                <span className="shrink-0 w-6 h-6 rounded-full bg-[#FAF9F5] border border-[#E8E2D5] flex items-center justify-center text-[10px] font-bold text-[#966E2E]">1</span>
                                <span>Tap the <Share2 size={12} className="inline mb-0.5" /> <strong>Share</strong> icon at the bottom of Safari.</span>
                            </li>
                            <li className="flex gap-3">
                                <span className="shrink-0 w-6 h-6 rounded-full bg-[#FAF9F5] border border-[#E8E2D5] flex items-center justify-center text-[10px] font-bold text-[#966E2E]">2</span>
                                <span>Scroll and tap <strong>Add to Home Screen</strong>.</span>
                            </li>
                            <li className="flex gap-3">
                                <span className="shrink-0 w-6 h-6 rounded-full bg-[#FAF9F5] border border-[#E8E2D5] flex items-center justify-center text-[10px] font-bold text-[#966E2E]">3</span>
                                <span>Tap <strong>Add</strong>. The DNS Admin icon will appear on your home screen.</span>
                            </li>
                        </ol>
                        <div className="flex items-center gap-2 mt-4 pt-3 border-t border-[#E8E2D5] text-[10px] text-emerald-700 font-bold uppercase tracking-wider">
                            <Check size={12} /> Works offline once installed
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
