import React, { useEffect, useState } from 'react';

interface InstallEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

declare global {
    interface Window {
        __installable?: boolean;
        __installed?: boolean;
        __installPrompt?: InstallEvent | null;
    }
}

const HIDDEN_KEY = 'empapp.install.hidden.v1';

function runningStandalone(): boolean {
    if (typeof window === 'undefined') return false;
    const iosStandalone = (window.navigator as unknown as { standalone?: boolean }).standalone;
    return window.matchMedia('(display-mode: standalone)').matches || iosStandalone === true;
}

function isIosSafari(): boolean {
    const ua = window.navigator.userAgent;
    const ios = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && 'ontouchend' in document);
    return ios && !/CriOS|FxiOS|EdgiOS/.test(ua);
}

export function InstallPrompt() {
    const [installEvent, setInstallEvent] = useState<InstallEvent | null>(null);
    const [iosHint, setIosHint] = useState(false);
    const [hidden, setHidden] = useState(true);

    useEffect(() => {
        if (runningStandalone()) {
            window.__installed = true;
            return;
        }
        let wasHidden = false;
        try {
            wasHidden = window.localStorage.getItem(HIDDEN_KEY) === '1';
        } catch {
            /* ignore */
        }
        setHidden(wasHidden);
        if (isIosSafari()) setIosHint(true);

        const onPrompt = (event: Event) => {
            event.preventDefault();
            const ready = event as InstallEvent;
            window.__installable = true;
            window.__installPrompt = ready;
            setInstallEvent(ready);
        };
        const onInstalled = () => {
            window.__installed = true;
            setInstallEvent(null);
        };
        // The browser can offer the install before this screen mounts (the login screen renders first).
        if (window.__installPrompt) setInstallEvent(window.__installPrompt);
        window.addEventListener('beforeinstallprompt', onPrompt);
        window.addEventListener('appinstalled', onInstalled);
        return () => {
            window.removeEventListener('beforeinstallprompt', onPrompt);
            window.removeEventListener('appinstalled', onInstalled);
        };
    }, []);

    if (hidden || (!installEvent && !iosHint)) return null;

    const hide = () => {
        setHidden(true);
        try {
            window.localStorage.setItem(HIDDEN_KEY, '1');
        } catch {
            /* ignore */
        }
    };

    const install = async () => {
        const ready = installEvent;
        if (!ready) return;
        setInstallEvent(null);
        await ready.prompt();
        await ready.userChoice;
    };

    return (
        <div className="app-install" role="region" aria-label="تثبيت التطبيق">
            <div className="app-install-text">
                <strong>ثبّت التطبيق على جهازك</strong>
                <span>
                    {iosHint
                        ? 'من زر المشاركة في سفاري اختار «إضافة إلى الشاشة الرئيسية».'
                        : 'يفتح زي أي تطبيق، من غير متصفح، وبيشتغل على طول.'}
                </span>
            </div>
            {installEvent ? (
                <button type="button" className="app-btn app-btn-primary app-install-btn" onClick={install}>
                    تثبيت
                </button>
            ) : null}
            <button type="button" className="app-install-x" onClick={hide} aria-label="إخفاء">
                ×
            </button>
        </div>
    );
}
