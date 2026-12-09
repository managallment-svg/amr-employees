import React, { useCallback, useEffect, useState } from 'react';

/*
 * Stand-ins for the three helpers the hosted File runtime provides, so the same app runs on any
 * static host. Behaviour matches the runtime: a card shell, a pass-through router, and state kept
 * on the device.
 */

export function FileRouter({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}

export function FileCard({
    children,
    lang,
    dir,
}: {
    children: React.ReactNode;
    lang?: string;
    dir?: 'rtl' | 'ltr';
}) {
    return (
        <div className="file-card" lang={lang} dir={dir}>
            {children}
        </div>
    );
}

export type LocalState<T> = [T, (next: T | ((previous: T) => T)) => void, { ready: boolean }];

export function useLocalState<T>(key: string, initial: T): LocalState<T> {
    const [value, setValue] = useState<T>(initial);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        try {
            const raw = window.localStorage.getItem(key);
            if (raw !== null) setValue(JSON.parse(raw) as T);
        } catch {
            /* private mode or a corrupt value: start clean */
        }
        setReady(true);
    }, [key]);

    const set = useCallback(
        (next: T | ((previous: T) => T)) => {
            setValue((previous) => {
                const resolved =
                    typeof next === 'function' ? (next as (value: T) => T)(previous) : next;
                try {
                    if (resolved === null || resolved === undefined) window.localStorage.removeItem(key);
                    else window.localStorage.setItem(key, JSON.stringify(resolved));
                } catch {
                    /* the page still works without device storage */
                }
                return resolved;
            });
        },
        [key],
    );

    return [value, set, { ready }];
}
