import React from 'react';
import { createRoot } from 'react-dom/client';
import { FileRouter } from '@instinct/files';
import { App } from './App';
import './tokens.css';
import './style.css';

createRoot(document.getElementById('root')!).render(
    <FileRouter>
        <App />
    </FileRouter>,
);

// The shell is cached so the app opens instantly and still opens offline; data always needs the network.
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {
            /* offline opening is a bonus; the app works without it */
        });
    });
}
