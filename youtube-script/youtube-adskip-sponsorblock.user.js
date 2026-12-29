// ==UserScript==
// @name         YouTube: Ad Skip + SponsorBlock
// @namespace    https://github.com/Sang-gg
// @version      2.3.0
// @description  Instant ad skip, anti-adblock purge, player-payload ad strip, Shorts ad observer, SponsorBlock (privacy hash, markers, toast & menu config).
// @author       Pan
// @match        https://www.youtube.com/*
// @match        https://www.youtube-nocookie.com/*
// @exclude      https://*.youtube.com/live_chat*
// @exclude      https://*.youtube.com/tv*
// @icon         https://i.ibb.co/X95g5gp/Gemini-Generated-Image-ff924d8fa27e1a57-clean-1-1-1.png
// @run-at       document-start
// @grant        GM_xmlhttpRequest
// @grant        unsafeWindow
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        GM_unregisterMenuCommand
// @connect      sponsor.ajay.app
// @updateURL    https://raw.githubusercontent.com/Sang-gg/web-script/main/youtube-script/youtube-adskip-sponsorblock.user.js
// @downloadURL  https://raw.githubusercontent.com/Sang-gg/web-script/main/youtube-script/youtube-adskip-sponsorblock.user.js
// ==/UserScript==

(function () {
    'use strict';

    const FLAG = '__YT_ADSB_FULL__';
    if (window[FLAG]) return;
    window[FLAG] = true;

    const CFG_KEY = 'yt_adsb_cfg_v1';
    const ALL_CATEGORIES = [
        { id: 'sponsor', label: 'Sponsor', color: '#00d400' },
        { id: 'selfpromo', label: 'Self-Promo', color: '#ffff00' },
        { id: 'interaction', label: 'Interaction', color: '#cc00ff' },
        { id: 'intro', label: 'Intro', color: '#00ffff' },
        { id: 'outro', label: 'Outro', color: '#0202ed' },
        { id: 'music_offtopic', label: 'Non-Music', color: '#ff9900' }
    ];
    const CATEGORY_MAP = new Map(ALL_CATEGORIES.map(c => [c.id, c]));

    const DEFAULT_CFG = {
        adSkip: true,
        sponsorBlock: true,
        showMarkers: true,
        showToast: true,
        skipCategories: ['sponsor', 'intro', 'outro', 'interaction', 'selfpromo']
    };

    function loadCfg() {
        try {
            const raw = typeof GM_getValue === 'function'
                ? GM_getValue(CFG_KEY, null)
                : localStorage.getItem(CFG_KEY);
            const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
            if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_CFG, skipCategories: [...DEFAULT_CFG.skipCategories] };
            const validCats = Array.isArray(parsed.skipCategories)
                ? parsed.skipCategories.filter(id => CATEGORY_MAP.has(id))
                : DEFAULT_CFG.skipCategories;
            return {
                adSkip: typeof parsed.adSkip === 'boolean' ? parsed.adSkip : DEFAULT_CFG.adSkip,
                sponsorBlock: typeof parsed.sponsorBlock === 'boolean' ? parsed.sponsorBlock : DEFAULT_CFG.sponsorBlock,
                showMarkers: typeof parsed.showMarkers === 'boolean' ? parsed.showMarkers : DEFAULT_CFG.showMarkers,
                showToast: typeof parsed.showToast === 'boolean' ? parsed.showToast : DEFAULT_CFG.showToast,
                skipCategories: validCats
            };
        } catch (e) {
            return { ...DEFAULT_CFG, skipCategories: [...DEFAULT_CFG.skipCategories] };
        }
    }

    const CFG = loadCfg();

    function saveCfg() {
        try {
            const serialized = JSON.stringify(CFG);
            if (typeof GM_setValue === 'function') GM_setValue(CFG_KEY, serialized);
            else localStorage.setItem(CFG_KEY, serialized);
        } catch (e) {}
    }

    // ---------------------------------------------------------------
    // Styles (ad hiding + SponsorBlock markers & toast)
    // ---------------------------------------------------------------
    const AD_SELECTORS = [
        '#masthead-ad',
        '#player-ads',
        '.video-ads.ytp-ad-module',
        '.ytp-ad-overlay-container',
        '.ytp-ad-image-overlay',
        '.ytp-ad-progress-list',
        '.ytp-ad-overlay-slot',

        'ytd-engagement-panel-section-list-renderer[target-id="engagement-panel-ads"]',
        'ytd-engagement-panel-section-list-renderer[target-id*="ads"]',
        'ytd-engagement-panel-section-list-renderer:has(ytd-ads-engagement-panel-content-renderer)',
        '#panels ytd-ads-engagement-panel-content-renderer',
        'yt-mealbar-promo-renderer',
        'tp-yt-paper-dialog:has(yt-mealbar-promo-renderer)',
        'tp-yt-paper-dialog:has(a[href="/premium"])',
        'ytd-upsell-dialog-renderer',
        'ytd-banner-promo-renderer',
        'ytd-statement-banner-renderer',

        'ytd-ad-slot-renderer',
        'ytd-in-feed-ad-layout-renderer',
        'ytd-promoted-sparkles-web-renderer',
        'ytd-promoted-sparkles-text-search-renderer',
        'ytd-search-pyv-renderer',
        'ytd-promoted-video-renderer',
        'ytd-compact-promoted-video-renderer',
        'ytd-display-ad-renderer',
        'ytd-rich-item-renderer:has(ytd-ad-slot-renderer)',
        'ytd-rich-item-renderer:has(ytd-display-ad-renderer)',
        'ytd-rich-section-renderer:has(ytd-statement-banner-renderer)',
        '#related ytd-ad-slot-renderer',

        'ytd-reel-video-renderer[is-ad]',
        'ytd-reel-video-renderer:has(ytd-ad-slot-renderer)',

        'ytd-consent-bump-v2-renderer'
    ];

    function syncAdCss() {
        let s = document.getElementById('yt-adsb-ad-css');
        if (!CFG.adSkip) {
            if (s) s.remove();
            return;
        }
        if (s) return;
        s = document.createElement('style');
        s.id = 'yt-adsb-ad-css';
        s.textContent = `${AD_SELECTORS.join(', ')} { display: none !important; opacity: 0 !important; pointer-events: none !important; }`;
        (document.head || document.documentElement).appendChild(s);
    }

    function injectUiStyles() {
        if (document.getElementById('yt-adsb-ui-css')) return;
        const s = document.createElement('style');
        s.id = 'yt-adsb-ui-css';
        s.textContent = `
            .yt-adsb-sb-marker {
                position: absolute;
                top: 0;
                height: 100%;
                pointer-events: none;
                z-index: 41;
                opacity: 0.85;
            }
            .yt-adsb-toast {
                position: absolute;
                right: 16px;
                bottom: 64px;
                z-index: 2147483000;
                display: flex;
                align-items: center;
                gap: 10px;
                padding: 8px 12px;
                border-radius: 8px;
                background: rgba(15, 15, 15, 0.88);
                color: #fff;
                font: 500 13px/1.3 Roboto, Arial, sans-serif;
                box-shadow: 0 4px 14px rgba(0, 0, 0, 0.45);
                pointer-events: auto;
                backdrop-filter: blur(4px);
            }
            .yt-adsb-toast-dot {
                width: 8px;
                height: 8px;
                border-radius: 50%;
                flex-shrink: 0;
            }
            .yt-adsb-toast-undo {
                border: 0;
                border-radius: 4px;
                padding: 3px 8px;
                background: rgba(255, 255, 255, 0.16);
                color: #fff;
                font: 500 12px/1.2 Roboto, Arial, sans-serif;
                cursor: pointer;
            }
            .yt-adsb-toast-undo:hover {
                background: rgba(255, 255, 255, 0.28);
            }
        `;
        (document.head || document.documentElement).appendChild(s);
    }

    function injectStyles() {
        syncAdCss();
        injectUiStyles();
    }

    // ---------------------------------------------------------------
    // Page-world player payload scrub (fetch + initial globals)
    // ---------------------------------------------------------------
    const W = (typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : window;

    function scrubAdPayload(obj, depth) {
        if (!obj || typeof obj !== 'object' || depth > 4) return;
        const keys = ['adPlacements', 'playerAds', 'adSlots'];
        for (const k of keys) {
            if (k in obj) {
                try { obj[k] = []; } catch (e) {}
            }
        }
        if ('adBreakHeartbeatParams' in obj) {
            try { obj.adBreakHeartbeatParams = ''; } catch (e) {}
        }
        if (obj.playerResponse && typeof obj.playerResponse === 'object') {
            scrubAdPayload(obj.playerResponse, depth + 1);
        }
        if (obj.player && typeof obj.player === 'object') {
            scrubAdPayload(obj.player, depth + 1);
        }
    }

    (function killPlayerAds() {
        if (W.__YT_ADSB_PATCHED__) return;

        if (typeof W.fetch === 'function') {
            const origFetch = W.fetch;
            W.fetch = function (input) {
                if (!CFG.adSkip) return origFetch.apply(this, arguments);
                const url = typeof input === 'string' ? input : (input && input.url) || '';
                if (!url.includes('/youtubei/v1/player')) {
                    return origFetch.apply(this, arguments);
                }
                return origFetch.apply(this, arguments).then(async (res) => {
                    if (!res.ok || res.status === 204) return res;
                    try {
                        const data = await res.clone().json();
                        scrubAdPayload(data, 0);
                        const headers = new Headers(res.headers);
                        headers.delete('content-length');
                        headers.delete('content-encoding');
                        const patched = new Response(JSON.stringify(data), {
                            status: res.status,
                            statusText: res.statusText,
                            headers
                        });
                        try {
                            Object.defineProperty(patched, 'url', { value: res.url });
                        } catch (e) {}
                        return patched;
                    } catch (e) {
                        return res;
                    }
                });
            };
        }

        for (const prop of ['ytInitialPlayerResponse', 'ytInitialData']) {
            try {
                let current = W[prop];
                if (current && CFG.adSkip) scrubAdPayload(current, 0);
                Object.defineProperty(W, prop, {
                    configurable: true,
                    get() { return current; },
                    set(v) {
                        if (CFG.adSkip) {
                            try { scrubAdPayload(v, 0); } catch (e) {}
                        }
                        current = v;
                    }
                });
            } catch (e) {}
        }

        W.__YT_ADSB_SCRUB__ = scrubAdPayload;
        W.__YT_ADSB_PATCHED__ = true;
    })();

    // ---------------------------------------------------------------
    // Ad skipping + narrowed overlay observer
    // ---------------------------------------------------------------
    let adSaved = null;
    let adOverlayObserver = null;
    let adClickRaf = 0;

    function clickSkipButton() {
        const skipBtn = document.querySelector(
            '.ytp-ad-skip-button, .ytp-ad-skip-button-modern, .ytp-skip-ad-button, .ytp-ad-skip-button-text'
        );
        if (skipBtn) {
            try { skipBtn.click(); } catch (e) {}
            return true;
        }
        return false;
    }

    function scheduleSkipClick() {
        if (adClickRaf) return;
        adClickRaf = requestAnimationFrame(() => {
            adClickRaf = 0;
            clickSkipButton();
        });
    }

    function stopAdOverlayObserver() {
        if (adOverlayObserver) {
            adOverlayObserver.disconnect();
            adOverlayObserver = null;
        }
        if (adClickRaf) {
            cancelAnimationFrame(adClickRaf);
            adClickRaf = 0;
        }
    }

    function handleAds(player, video) {
        if (!CFG.adSkip) {
            stopAdOverlayObserver();
            return;
        }
        player = player || getActivePlayer();
        if (!player) return;

        const isAd = player.classList.contains('ad-showing') || player.classList.contains('ad-interrupting');
        video = video || player.querySelector('video.html5-main-video') || player.querySelector('video');

        if (isAd && video) {
            if (!adSaved) adSaved = { rate: video.playbackRate, muted: video.muted, volume: video.volume };
            try {
                video.muted = true;
                if (video.playbackRate < 16) video.playbackRate = 16.0;
                if (isFinite(video.duration) && video.duration > 0 && video.currentTime < video.duration - 0.2) {
                    video.currentTime = video.duration - 0.05;
                }
            } catch (e) {}

            if (!clickSkipButton() && !adOverlayObserver) {
                const target = player.querySelector('.video-ads.ytp-ad-module') || player;
                adOverlayObserver = new MutationObserver(scheduleSkipClick);
                adOverlayObserver.observe(target, { childList: true, subtree: true });
            }
            return;
        }

        if (!isAd) {
            stopAdOverlayObserver();
            if (adSaved) {
                const saved = adSaved;
                adSaved = null;
                if (video) {
                    try {
                        if (video.playbackRate > 2) video.playbackRate = saved.rate || 1;
                        if (saved.muted === false && video.muted) video.muted = false;
                        if (typeof saved.volume === 'number' && Math.abs(video.volume - saved.volume) > 0.01) {
                            video.volume = saved.volume;
                        }
                    } catch (e) {}
                }
            }
        }
    }

    // ---------------------------------------------------------------
    // Lazy element waiter (short-lived, auto-disconnecting)
    // ---------------------------------------------------------------
    const activeWaiters = new Map();

    function stopWaiter(key) {
        const w = activeWaiters.get(key);
        if (!w) return;
        w.obs.disconnect();
        clearTimeout(w.timer);
        activeWaiters.delete(key);
    }

    function waitForElement(key, findFn, onFound, timeoutMs = 8000) {
        const immediate = findFn();
        if (immediate) {
            stopWaiter(key);
            onFound(immediate);
            return;
        }
        if (activeWaiters.has(key)) return;

        let raf = 0;
        const obs = new MutationObserver(() => {
            if (raf) return;
            raf = requestAnimationFrame(() => {
                raf = 0;
                const el = findFn();
                if (el) {
                    stopWaiter(key);
                    onFound(el);
                }
            });
        });
        obs.observe(document.documentElement, { childList: true, subtree: true });
        const timer = setTimeout(() => {
            if (raf) cancelAnimationFrame(raf);
            stopWaiter(key);
        }, timeoutMs);

        activeWaiters.set(key, { obs, timer });
    }

    // ---------------------------------------------------------------
    // Anti-adblock popup — observe ytd-popup-container
    // ---------------------------------------------------------------
    function clearEnforcementModal(root) {
        if (!CFG.adSkip || !root) return;
        const modal = root.querySelector('ytd-enforcement-message-view-model');
        if (!modal) return;
        const dialog = modal.closest('tp-yt-paper-dialog') || modal;
        dialog.remove();

        // Remove backdrop only if no other paper-dialog remains open
        const openDialog = document.querySelector('tp-yt-paper-dialog[aria-hidden="false"], tp-yt-paper-dialog:not([style*="display: none"])');
        if (!openDialog) {
            document.querySelectorAll('tp-yt-iron-overlay-backdrop').forEach(b => b.remove());
        }

        const p = getActivePlayer();
        const v = (p && (p.querySelector('video.html5-main-video') || p.querySelector('video')))
            || document.querySelector('video.html5-main-video')
            || document.querySelector('video');
        if (v && v.paused) { try { v.play(); } catch (e) {} }
    }

    const popupObserver = new MutationObserver((muts) => {
        for (const m of muts) {
            for (const n of m.addedNodes) {
                if (n.nodeType !== 1) continue;
                if (n.tagName === 'YTD-ENFORCEMENT-MESSAGE-VIEW-MODEL' || n.querySelector('ytd-enforcement-message-view-model')) {
                    clearEnforcementModal(n.parentElement || document);
                    return;
                }
            }
        }
    });

    let popupBound = false;

    function bindPopupObserver() {
        if (popupBound || location.hostname.includes('youtube-nocookie.com')) return;
        waitForElement(
            'popup-container',
            () => document.querySelector('ytd-popup-container'),
            (container) => {
                popupBound = true;
                if (!container.__yt_adsb_popup_obs) {
                    container.__yt_adsb_popup_obs = true;
                    popupObserver.observe(container, { childList: true, subtree: true });
                }
                clearEnforcementModal(container);
            }
        );
    }

    // ---------------------------------------------------------------
    // Shorts feed — observe only while on /shorts routes
    // ---------------------------------------------------------------
    let observedShortsFeed = null;

    function handleShortsAdReel(el) {
        if (!CFG.adSkip) return;
        const isAd = el.hasAttribute('is-ad') || el.querySelector('ytd-ad-slot-renderer, ytd-in-feed-ad-layout-renderer');
        if (!isAd) return;

        if (el.hasAttribute('is-active')) {
            el.style.display = 'none';
            const nextBtn = document.querySelector('#navigation-button-down button');
            if (nextBtn) {
                try { nextBtn.click(); } catch (e) {}
                return;
            }
        }
        el.remove();
    }

    function nukeShortsAds(root) {
        if (!CFG.adSkip) return;
        const scope = root || document;
        scope.querySelectorAll('ytd-reel-video-renderer').forEach(handleShortsAdReel);
    }

    const shortsObserver = new MutationObserver(muts => {
        if (!CFG.adSkip) return;
        for (const m of muts) {
            for (const n of m.addedNodes) {
                if (n.nodeType !== 1) continue;
                if (n.tagName === 'YTD-REEL-VIDEO-RENDERER') {
                    handleShortsAdReel(n);
                } else {
                    nukeShortsAds(n);
                }
            }
        }
    });

    function stopShortsObserver() {
        stopWaiter('shorts-feed');
        shortsObserver.disconnect();
        observedShortsFeed = null;
    }

    function watchShorts() {
        if (!location.pathname.startsWith('/shorts')) {
            stopShortsObserver();
            return;
        }
        waitForElement(
            'shorts-feed',
            () => document.querySelector('ytd-shorts') || document.querySelector('#shorts-container'),
            (feed) => {
                if (observedShortsFeed !== feed) {
                    shortsObserver.disconnect();
                    observedShortsFeed = feed;
                    shortsObserver.observe(feed, { childList: true, subtree: true });
                }
                nukeShortsAds(feed);
            }
        );
    }

    // ---------------------------------------------------------------
    // SponsorBlock — privacy hash prefix, 404 cache, markers & toast
    // ---------------------------------------------------------------
    let currentVid = null;
    let segments = [];
    const segmentMemCache = new Map();
    const skippedUUIDs = new Set();
    let toastTimer = 0;

    function getVideoId() {
        const u = new URL(location.href);
        if (u.pathname.startsWith('/watch')) return u.searchParams.get('v');
        if (u.pathname.startsWith('/shorts/')) return u.pathname.split('/')[2];
        return null;
    }

    async function sha256Hex(str) {
        if (!crypto?.subtle) return null;
        const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
        return Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('');
    }

    function httpGet(url, cb) {
        if (typeof GM_xmlhttpRequest === 'function') {
            GM_xmlhttpRequest({
                method: 'GET',
                url,
                timeout: 8000,
                onload: r => cb(r.status, r.responseText)
            });
        } else {
            fetch(url)
                .then(async r => cb(r.status, r.ok ? await r.text() : ''))
                .catch(() => cb(0, ''));
        }
    }

    function getCacheKey(vid) {
        return `sb_v2_${vid}_${CFG.skipCategories.slice().sort().join(',')}`;
    }

    function onSegmentsReady(vid, list) {
        if (vid !== currentVid) return;
        segments = list;
        renderMarkers();
        const p = getActivePlayer();
        const v = p && (p.querySelector('video.html5-main-video') || p.querySelector('video'));
        if (v && !v.paused) checkSegments(v);
    }

    async function fetchSegments(vid) {
        if (!CFG.sponsorBlock || !vid || !CFG.skipCategories.length) {
            segments = [];
            clearMarkers();
            return;
        }

        const key = getCacheKey(vid);
        if (segmentMemCache.has(key)) {
            onSegmentsReady(vid, segmentMemCache.get(key));
            return;
        }
        try {
            const cached = sessionStorage.getItem(key);
            if (cached !== null) {
                const parsed = JSON.parse(cached);
                segmentMemCache.set(key, parsed);
                onSegmentsReady(vid, parsed);
                return;
            }
        } catch (e) {}

        const cats = encodeURIComponent(JSON.stringify(CFG.skipCategories));
        const hash = await sha256Hex(vid);
        const usePrefix = Boolean(hash);
        const api = usePrefix
            ? `https://sponsor.ajay.app/api/skipSegments/${hash.slice(0, 4)}?categories=${cats}`
            : `https://sponsor.ajay.app/api/skipSegments?videoID=${encodeURIComponent(vid)}&categories=${cats}`;

        httpGet(api, (status, text) => {
            if (vid !== currentVid) return;
            if (status === 404) {
                segmentMemCache.set(key, []);
                try { sessionStorage.setItem(key, '[]'); } catch (e) {}
                onSegmentsReady(vid, []);
                return;
            }
            if (status !== 200 || !text) return;

            try {
                const data = JSON.parse(text);
                let items = [];
                if (usePrefix && Array.isArray(data)) {
                    const match = data.find(entry => entry.videoID === vid);
                    items = match && Array.isArray(match.segments) ? match.segments : [];
                } else if (Array.isArray(data)) {
                    items = data;
                }

                const parsed = items
                    .filter(x => x && Array.isArray(x.segment) && (x.actionType || 'skip') === 'skip')
                    .map(x => ({
                        uuid: x.UUID || `${x.segment[0]}_${x.segment[1]}`,
                        start: x.segment[0],
                        end: x.segment[1],
                        category: x.category || 'sponsor'
                    }));

                segmentMemCache.set(key, parsed);
                try { sessionStorage.setItem(key, JSON.stringify(parsed)); } catch (e) {}
                onSegmentsReady(vid, parsed);
            } catch (e) {}
        });
    }

    function clearMarkers() {
        document.querySelectorAll('.yt-adsb-sb-marker').forEach(el => el.remove());
    }

    function renderMarkers() {
        clearMarkers();
        if (!CFG.sponsorBlock || !CFG.showMarkers || !segments.length) return;

        const player = getActivePlayer();
        if (!player) return;
        const video = player.querySelector('video.html5-main-video') || player.querySelector('video');
        const list = player.querySelector('.ytp-progress-list');
        if (!video || !list || !isFinite(video.duration) || video.duration <= 0) return;

        const dur = video.duration;
        for (const seg of segments) {
            const startPct = Math.max(0, Math.min(100, (seg.start / dur) * 100));
            const endPct = Math.max(startPct, Math.min(100, (seg.end / dur) * 100));
            const widthPct = endPct - startPct;
            if (widthPct <= 0) continue;

            const bar = document.createElement('div');
            bar.className = 'yt-adsb-sb-marker';
            bar.style.left = `${startPct}%`;
            bar.style.width = `${widthPct}%`;
            bar.style.backgroundColor = CATEGORY_MAP.get(seg.category)?.color || '#00d400';
            list.appendChild(bar);
        }
    }

    function removeToast() {
        clearTimeout(toastTimer);
        toastTimer = 0;
        document.querySelectorAll('.yt-adsb-toast').forEach(el => el.remove());
    }

    function showSkipToast(player, video, seg, prevTime) {
        if (!CFG.showToast || !player) return;
        removeToast();

        const info = CATEGORY_MAP.get(seg.category) || { label: seg.category, color: '#00d400' };
        const toast = document.createElement('div');
        toast.className = 'yt-adsb-toast';

        const dot = document.createElement('span');
        dot.className = 'yt-adsb-toast-dot';
        dot.style.backgroundColor = info.color;

        const text = document.createElement('span');
        text.textContent = `Đã bỏ qua ${info.label}`;

        const undo = document.createElement('button');
        undo.type = 'button';
        undo.className = 'yt-adsb-toast-undo';
        undo.textContent = 'Hoàn tác';
        undo.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            try { video.currentTime = prevTime; } catch (err) {}
            removeToast();
        });

        toast.append(dot, text, undo);
        player.appendChild(toast);
        toastTimer = setTimeout(removeToast, 3500);
    }

    function checkSegments(v, player) {
        if (!CFG.sponsorBlock || !segments.length || !v || v.paused) return;
        const t = v.currentTime;
        for (const seg of segments) {
            if (skippedUUIDs.has(seg.uuid)) continue;
            if (t >= seg.start && t < seg.end - 0.3) {
                skippedUUIDs.add(seg.uuid);
                const dur = isFinite(v.duration) && v.duration > 0 ? v.duration : Infinity;
                const target = seg.end >= dur - 0.3 ? Math.max(0, dur - 0.05) : seg.end;
                try {
                    v.currentTime = target;
                    showSkipToast(player || getActivePlayer(), v, seg, t);
                } catch (e) {}
                break;
            }
        }
    }

    // ---------------------------------------------------------------
    // Player binding — handles #movie_player and #shorts-player
    // ---------------------------------------------------------------
    function getActivePlayer() {
        if (location.pathname.startsWith('/shorts')) {
            return document.getElementById('shorts-player')
                || document.querySelector('ytd-shorts .html5-video-player')
                || document.getElementById('movie_player');
        }
        return document.getElementById('movie_player')
            || document.querySelector('.html5-video-player');
    }

    function bindVideoElement(player, video) {
        if (!video || video.__yt_adsb_bound) return;
        video.__yt_adsb_bound = true;

        video.addEventListener('loadedmetadata', renderMarkers);
        video.addEventListener('durationchange', () => {
            renderMarkers();
            if (player.classList.contains('ad-showing') || player.classList.contains('ad-interrupting')) {
                handleAds(player, video);
            }
        });
        video.addEventListener('timeupdate', () => {
            if (player.classList.contains('ad-showing') || player.classList.contains('ad-interrupting')) {
                handleAds(player, video);
            } else {
                checkSegments(video, player);
            }
        });
    }

    function attachPlayer(player) {
        if (!player) return;

        if (!player.__yt_adsb_patched && typeof player.getPlayerResponse === 'function') {
            try {
                const orig = player.getPlayerResponse.bind(player);
                player.getPlayerResponse = function () {
                    const r = orig();
                    if (CFG.adSkip) {
                        try { scrubAdPayload(r, 0); } catch (e) {}
                    }
                    return r;
                };
                player.__yt_adsb_patched = true;
            } catch (e) {}
        }

        if (!player.__yt_adsb_obs) {
            player.__yt_adsb_obs = true;
            const classObs = new MutationObserver(() => handleAds(player));
            classObs.observe(player, { attributes: true, attributeFilter: ['class'] });
        }

        const findVideo = () => player.querySelector('video.html5-main-video') || player.querySelector('video');
        const videoKey = `${player.id || 'player'}-video`;
        waitForElement(videoKey, findVideo, (video) => {
            bindVideoElement(player, video);
            handleAds(player, video);
            renderMarkers();
        });
    }

    function bindPlayer() {
        const key = location.pathname.startsWith('/shorts') ? 'shorts-player' : 'watch-player';
        stopWaiter(key === 'shorts-player' ? 'watch-player' : 'shorts-player');
        waitForElement(key, getActivePlayer, attachPlayer);
    }

    // ---------------------------------------------------------------
    // Userscript menu configuration
    // ---------------------------------------------------------------
    const menuIds = [];

    function registerMenus() {
        if (typeof GM_registerMenuCommand !== 'function') return;

        if (typeof GM_unregisterMenuCommand === 'function') {
            while (menuIds.length) {
                try { GM_unregisterMenuCommand(menuIds.pop()); } catch (e) { break; }
            }
        } else if (menuIds.length) {
            return;
        }

        const addItem = (label, fn) => {
            try {
                const id = GM_registerMenuCommand(label, fn);
                if (id !== undefined) menuIds.push(id);
            } catch (e) {}
        };

        addItem(`${CFG.adSkip ? '[ON]' : '[OFF]'} Chặn quảng cáo`, () => {
            CFG.adSkip = !CFG.adSkip;
            saveCfg();
            syncAdCss();
            handleAds();
            registerMenus();
        });

        addItem(`${CFG.sponsorBlock ? '[ON]' : '[OFF]'} SponsorBlock`, () => {
            CFG.sponsorBlock = !CFG.sponsorBlock;
            saveCfg();
            if (CFG.sponsorBlock && currentVid) fetchSegments(currentVid);
            else { segments = []; clearMarkers(); }
            registerMenus();
        });

        addItem(`${CFG.showMarkers ? '[ON]' : '[OFF]'} Vạch SponsorBlock trên thanh tua`, () => {
            CFG.showMarkers = !CFG.showMarkers;
            saveCfg();
            renderMarkers();
            registerMenus();
        });

        addItem(`${CFG.showToast ? '[ON]' : '[OFF]'} Thông báo khi tự bỏ qua`, () => {
            CFG.showToast = !CFG.showToast;
            saveCfg();
            if (!CFG.showToast) removeToast();
            registerMenus();
        });

        for (const cat of ALL_CATEGORIES) {
            const active = CFG.skipCategories.includes(cat.id);
            addItem(`  ${active ? '[x]' : '[ ]'} Category: ${cat.label}`, () => {
                if (CFG.skipCategories.includes(cat.id)) {
                    CFG.skipCategories = CFG.skipCategories.filter(id => id !== cat.id);
                } else {
                    CFG.skipCategories = [...CFG.skipCategories, cat.id];
                }
                saveCfg();
                if (currentVid && CFG.sponsorBlock) fetchSegments(currentVid);
                registerMenus();
            });
        }
    }

    // ---------------------------------------------------------------
    // Navigation & initialization
    // ---------------------------------------------------------------
    function onNav() {
        injectStyles();
        bindPopupObserver();
        bindPlayer();

        const vid = getVideoId();
        if (!vid) {
            currentVid = null;
            segments = [];
            skippedUUIDs.clear();
            clearMarkers();
            removeToast();
        } else if (vid !== currentVid) {
            currentVid = vid;
            segments = [];
            skippedUUIDs.clear();
            clearMarkers();
            removeToast();
            fetchSegments(vid);
        }

        watchShorts();
    }

    injectStyles();
    registerMenus();
    window.addEventListener('yt-navigate-finish', onNav);
    window.addEventListener('popstate', onNav);
    document.addEventListener('DOMContentLoaded', onNav);
    onNav();
})();
