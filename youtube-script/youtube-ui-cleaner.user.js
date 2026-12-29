// ==UserScript==
// @name         YouTube: Dọn dẹp giao diện 
// @namespace    https://github.com/Sang-gg
// @version      2.4.0
// @description  Dọn dẹp YouTube theo tùy chọn: bật/tắt quảng cáo, tài trợ, mua sắm, lớp phủ trình phát và các nút/mục giao diện thừa.
// @author       Pan
// @match        *://*.youtube.com/*
// @exclude      *://*.youtube.com/live_chat*
// @exclude      *://*.youtube.com/tv*
// @icon         https://www.google.com/s2/favicons?domain=youtube.com
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @run-at       document-start
// @noframes
// @updateURL    https://raw.githubusercontent.com/Sang-gg/web-script/main/youtube-script/youtube-ui-cleaner.user.js
// @downloadURL  https://raw.githubusercontent.com/Sang-gg/web-script/main/youtube-script/youtube-ui-cleaner.user.js
// ==/UserScript==

(() => {
    'use strict';

    const INSTANCE = Symbol.for('panx.youtube-ui-cleaner');
    if (window[INSTANCE]) return;
    window[INSTANCE] = true;

    const CFG_KEY = 'yt_ui_cleaner_cfg_v2';
    const STYLE_ID = 'ytc-cleaner-css';
    const MODAL_CSS_ID = 'ytc-modal-css';
    const MODAL_ID = 'ytc-settings-modal';
    const HIDE_ATTR = 'data-ytc-hide';
    const BATCH_MS = 120;

    // Toàn bộ bộ lọc chia theo 4 nhóm; mặc định bật tất cả
    const SECTIONS = [
        {
            title: '1. Quảng cáo & Nội dung tài trợ',
            items: [
                {
                    key: 'adBadges',
                    label: 'Nhãn quảng cáo / tài trợ / sản phẩm',
                    css: '.badge-style-type-premium, .badge-style-type-promoted, .badge-style-type-sponsorships'
                },
                {
                    key: 'adFeeds',
                    label: 'Quảng cáo feed, tìm kiếm, masthead & companion',
                    css: [
                        '.ytd-display-ad-renderer', 'ytd-display-ad-renderer', 'ytd-ad-slot-renderer',
                        '.ytd-promoted-sparkles-text-search-renderer', 'ytd-promoted-sparkles-text-search-renderer',
                        '.ytd-promoted-sparkles-web-renderer', 'ytd-promoted-sparkles-web-renderer',
                        '.ytd-search-pyv-renderer', 'ytd-search-pyv-renderer',
                        '.ytd-video-masthead-ad-v3-renderer', 'ytd-video-masthead-ad-v3-renderer',
                        '.ytd-player-legacy-desktop-watch-ads-renderer', 'ytd-action-companion-ad-renderer', 'ytd-promoted-video-renderer',
                        'ytd-rich-item-renderer:has(ytd-display-ad-renderer)'
                    ].join(', ')
                },
                {
                    key: 'adShortsSponsored',
                    label: 'Kệ Shorts & bài đăng tài trợ',
                    css: 'ytd-reel-shelf-renderer:has(ytd-ad-slot-renderer), ytd-backstage-post-thread-renderer:has(ytd-sponsorships-list-renderer)'
                }
            ]
        },
        {
            title: '2. Mua sắm, Hội viên & Ủng hộ',
            items: [
                {
                    key: 'shopShelves',
                    label: 'Kệ hàng hóa, sản phẩm & vinh danh',
                    css: '.ytd-merch-shelf-renderer, ytd-merch-shelf-renderer, ytd-shopping-shelf-renderer, .ytd-product-item-renderer, .ytd-product-renderer, ytd-recognition-shelf-renderer'
                },
                {
                    key: 'joinButton',
                    label: 'Nút "Tham gia kênh này"',
                    css: '[aria-label="Tham gia kênh này"]'
                },
                {
                    key: 'supportButtons',
                    label: 'Nút Buy / Cửa hàng / Mua / Super Thanks / Thanks',
                    css: ''
                }
            ]
        },
        {
            title: '3. Trình phát video',
            items: [
                {
                    key: 'playerAds',
                    label: 'Lớp phủ quảng cáo trên player (.ytp-ad-*)',
                    css: '.ytp-ad-button-icon, .ytp-ad-image-overlay, .ytp-ad-module, .ytp-ad-overlay-container, .ytp-ad-player-overlay, .ytp-ad-text-overlay'
                },
                {
                    key: 'playerEndCards',
                    label: 'Thẻ đề xuất cuối video (.ytp-ce-*)',
                    css: '.ytp-ce-bottom-left-quad, .ytp-ce-bottom-right-quad, .ytp-ce-channel-this, .ytp-ce-expanding-image, .ytp-ce-shadow, .ytp-ce-size-1280, .ytp-ce-top-left-quad, .ytp-ce-top-right-quad'
                },
                {
                    key: 'playerOverlays',
                    label: 'Watermark, icon thẻ thông tin & nhãn trả phí',
                    css: '.branding-img-container, .ytp-cards-button-icon, .ytp-paid-content-overlay, .ytp-watermark'
                },
                {
                    key: 'playerPauseGrid',
                    label: 'Overlay tạm dừng & lưới gợi ý toàn màn hình',
                    css: '.ytp-pause-overlay, div.ytp-fullscreen-grid-stills-container'
                }
            ]
        },
        {
            title: '4. Giao diện, Nút bấm & Thanh điều hướng',
            items: [
                {
                    key: 'btnMore',
                    label: 'Nút "Thao tác khác"',
                    css: '#button-shape.style-scope.ytd-menu-renderer > [aria-label="Thao tác khác"]'
                },
                {
                    key: 'btnCommunity',
                    label: 'Nút "Chuyển đến trang cộng đồng"',
                    css: '[aria-label="Chuyển đến trang cộng đồng"]'
                },
                {
                    key: 'btnSave',
                    label: 'Nút "Lưu vào danh sách phát"',
                    css: '[aria-label="Lưu vào danh sách phát"]'
                },
                {
                    key: 'btnClip',
                    label: 'Nút "Tạo đoạn video"',
                    css: '[aria-label="Tạo đoạn video"]'
                },
                {
                    key: 'btnHype',
                    label: 'Nút "Khuấy động" (Hype)',
                    css: 'ytd-watch-metadata :is(yt-button-view-model, button-view-model, ytd-button-renderer):has(button:is([aria-label*="khuấy động" i], [aria-label="Hype" i], [aria-label^="Hype " i], [aria-label="Hyped" i], [aria-label^="Hyped " i])), ytd-watch-metadata button:is([aria-label*="khuấy động" i], [aria-label="Hype" i], [aria-label^="Hype " i], [aria-label="Hyped" i], [aria-label^="Hyped " i])'
                },
                {
                    key: 'hypeInfo',
                    label: 'Điểm & nhãn "Khuấy động" (dòng thông tin / feed)',
                    css: 'ytd-watch-info-text #info > a.yt-simple-endpoint:not([href])'
                },
                {
                    key: 'btnAskAi',
                    label: 'Nút & khung "Đặt câu hỏi" (Ask AI)',
                    css: 'yt-button-view-model:has(button-view-model.you-chat-entrypoint-button), button-view-model.you-chat-entrypoint-button, yt-video-description-youchat-section-view-model, ytd-engagement-panel-section-list-renderer[target-id="PAyouchat"]'
                },
                {
                    key: 'btnDownload',
                    label: 'Nút & mục menu "Tải xuống"',
                    css: 'ytd-download-button-renderer, ytd-menu-service-item-download-renderer'
                },
                {
                    key: 'btnFlexible',
                    label: 'Nhóm nút phụ dưới video (#flexible-item-buttons)',
                    css: '[has-flexible-items] > #flexible-item-buttons'
                },
                {
                    key: 'sidebarLinks',
                    label: 'Liên kết cuối thanh bên, Báo cáo, Phản hồi & Trợ giúp',
                    css: '#guide-links-primary, #guide-links-secondary, [href="/reporthistory"], [title="Gửi ý kiến phản hồi"], [title="Trợ giúp"]'
                },
                {
                    key: 'sidebarSections',
                    label: 'Mục "Khác" & các mục thanh bên thứ 4–6',
                    css: 'ytd-guide-collapsible-section-entry-renderer:has(a#endpoint[title="Khác"]), ytd-guide-collapsible-section-entry-renderer:has(a[href="/playables"]), ytd-guide-collapsible-section-entry-renderer:has(a[href="https://music.youtube.com/"]), ytd-guide-section-renderer:nth-of-type(4), ytd-guide-section-renderer:nth-of-type(5), ytd-guide-section-renderer:nth-of-type(6)'
                },
                {
                    key: 'promosAndSurveys',
                    label: 'Popup mealbar & khảo sát (inline / Poll)',
                    css: 'div#main.style-scope.yt-mealbar-promo-renderer, .ytd-inline-survey-renderer'
                },
                {
                    key: 'miscUi',
                    label: 'Infocards mô tả, side rail, attachments & kệ feed',
                    css: 'ytd-video-description-infocards-section-renderer, yt-side-rail-view-model.ytSideRailViewModelHost.ytSideRailViewModelBorder, .ytLockupAttachmentsViewModelHost > div.ytLockupAttachmentsViewModelAttachment, ytd-rich-grid-slim-media, ytd-rich-item-renderer.ytdRichItemRendererIsSlimMedia, ytd-rich-shelf-renderer.style-scope.ytd-rich-section-renderer'
                }
            ]
        }
    ];

    const ALL_ITEMS = SECTIONS.flatMap(s => s.items);

    // Quy tắc :has-text không hỗ trợ trực tiếp trong CSS
    const TEXT_RULES = [
        {
            tag: 'YTD-RICH-ITEM-RENDERER',
            key: 'adFeeds',
            test: el => {
                for (const s of el.querySelectorAll('span')) {
                    if (/Quảng cáo|Sponsored|Được tài trợ/i.test(s.textContent || '')) return true;
                }
                return false;
            }
        },
        { tag: 'YTD-REEL-SHELF-RENDERER', key: 'adShortsSponsored', re: /Sponsored|Được tài trợ/i },
        { tag: 'YTD-BADGE-SUPPORTED-RENDERER', key: 'adBadges', re: /Promoted|Promotion|Shop|Sponsored|Sản phẩm|Được tài trợ/i },
        { tag: 'YT-BADGE-VIEW-MODEL', key: 'adBadges', re: /^(Promoted|Promotion|Shop|Sponsored|Quảng cáo|Sản phẩm|Được tài trợ)\b/i },
        { tag: 'YT-BADGE-VIEW-MODEL', key: 'hypeInfo', re: /khuấy động|hype/i },
        { tag: 'TP-YT-PAPER-BUTTON', key: 'supportButtons', re: /^(Buy|Cửa hàng|Mua|Super Thanks|Thanks)$/i },
        { tag: 'YTD-MENU-SERVICE-ITEM-RENDERER', key: 'supportButtons', re: /^(Cảm ơn|Thanks|Super Thanks)(\s|$)/i },
        { tag: 'YTD-RICH-SHELF-RENDERER', key: 'shopShelves', re: /^(Buy|Mua)$/i },
        { tag: 'YTD-ENGAGEMENT-PANEL-SECTION-LIST-RENDERER', key: 'promosAndSurveys', re: /Khảo sát|Poll/i }
    ];

    const RULE_MAP = new Map();
    for (const r of TEXT_RULES) {
        if (!RULE_MAP.has(r.tag)) RULE_MAP.set(r.tag, []);
        RULE_MAP.get(r.tag).push(r);
    }
    const RULE_SELECTOR = [...RULE_MAP.keys()].map(t => t.toLowerCase()).join(', ');

    const DEFAULT_CFG = Object.fromEntries(ALL_ITEMS.map(i => [i.key, true]));

    function loadCfg() {
        try {
            const raw = typeof GM_getValue === 'function'
                ? GM_getValue(CFG_KEY, null)
                : localStorage.getItem(CFG_KEY);
            const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
            if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_CFG };
            const next = { ...DEFAULT_CFG };
            for (const item of ALL_ITEMS) {
                if (typeof parsed[item.key] === 'boolean') next[item.key] = parsed[item.key];
            }
            return next;
        } catch {
            return { ...DEFAULT_CFG };
        }
    }

    let cfg = loadCfg();

    function saveCfg() {
        try {
            const serialized = JSON.stringify(cfg);
            if (typeof GM_setValue === 'function') GM_setValue(CFG_KEY, serialized);
            else localStorage.setItem(CFG_KEY, serialized);
        } catch {}
    }

    function buildCss() {
        const selectors = [];
        for (const item of ALL_ITEMS) {
            if (!cfg[item.key]) continue;
            if (item.css) selectors.push(item.css);
        }
        for (const rule of TEXT_RULES) {
            if (cfg[rule.key]) selectors.push(`[${HIDE_ATTR}="${rule.key}"]`);
        }
        return selectors.length ? `${selectors.join(',\n')} { display: none !important; }` : '';
    }

    function syncStyle() {
        const css = buildCss();
        let s = document.getElementById(STYLE_ID);
        if (!css) {
            s?.remove();
            return;
        }
        if (!s) {
            s = document.createElement('style');
            s.id = STYLE_ID;
            (document.head || document.documentElement).appendChild(s);
        }
        s.textContent = css;
    }

    function needsObserver() {
        return TEXT_RULES.some(r => cfg[r.key]);
    }

    function evaluate(el) {
        const rules = RULE_MAP.get(el.tagName);
        if (!rules) return;
        const text = (el.textContent || '').trim();
        for (const rule of rules) {
            if (!cfg[rule.key]) continue;
            const matched = rule.test ? rule.test(el) : rule.re.test(text);
            if (matched) {
                el.setAttribute(HIDE_ATTR, rule.key);
                return;
            }
        }
        el.removeAttribute(HIDE_ATTR);
    }

    const pending = new Set();
    let timer = 0;

    function flush() {
        timer = 0;
        if (!needsObserver()) {
            pending.clear();
            return;
        }
        for (const node of pending) {
            if (!node.isConnected) continue;
            if (node.matches(RULE_SELECTOR)) evaluate(node);
            for (const child of node.querySelectorAll(RULE_SELECTOR)) evaluate(child);
        }
        pending.clear();
    }

    function queue(node) {
        if (!needsObserver() || !node || node.nodeType !== 1) return;
        pending.add(node);
        if (!timer) timer = setTimeout(flush, BATCH_MS);
    }

    function scanAll() {
        if (!document.body) return;
        for (const el of document.querySelectorAll(RULE_SELECTOR)) evaluate(el);
    }

    let observer = null;
    function syncObserver() {
        if (!document.body) return;
        if (needsObserver() && !observer) {
            observer = new MutationObserver(records => {
                for (const r of records) {
                    for (const n of r.addedNodes) {
                        if (n.nodeType === 1) queue(n);
                    }
                    if (r.target?.nodeType === 1) {
                        const host = r.target.closest?.(RULE_SELECTOR);
                        if (host) queue(host);
                    }
                }
            });
            observer.observe(document.body, { childList: true, subtree: true });
        } else if (!needsObserver() && observer) {
            observer.disconnect();
            observer = null;
            pending.clear();
            clearTimeout(timer);
            timer = 0;
        }
    }

    function applyAll() {
        saveCfg();
        syncStyle();
        syncObserver();
        scanAll();
    }

    // ---------------------------------------------------------------
    // Giao diện bật/tắt
    // ---------------------------------------------------------------
    const MODAL_CSS = `
        #${MODAL_ID} {
            position: fixed;
            inset: 0;
            z-index: 2147483647;
            display: flex;
            align-items: center;
            justify-content: center;
            background: rgba(0, 0, 0, 0.65);
            backdrop-filter: blur(4px);
            font: 14px/1.4 Roboto, Arial, sans-serif;
            padding: 16px;
        }
        #${MODAL_ID} * { box-sizing: border-box; }
        .ytc-dialog {
            width: min(560px, 100%);
            max-height: min(85vh, 720px);
            display: flex;
            flex-direction: column;
            background: #181818;
            color: #f1f1f1;
            border: 1px solid rgba(255, 255, 255, 0.14);
            border-radius: 12px;
            box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6);
            overflow: hidden;
        }
        :root:not([dark]) .ytc-dialog {
            background: #fff;
            color: #0f0f0f;
            border-color: rgba(0, 0, 0, 0.14);
        }
        .ytc-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 14px 18px;
            border-bottom: 1px solid rgba(128, 128, 128, 0.25);
        }
        .ytc-title { margin: 0; font-size: 16px; font-weight: 600; }
        .ytc-close {
            width: 32px;
            height: 32px;
            border: 0;
            border-radius: 50%;
            background: transparent;
            color: inherit;
            font-size: 18px;
            cursor: pointer;
        }
        .ytc-close:hover { background: rgba(128, 128, 128, 0.2); }
        .ytc-body {
            padding: 14px 18px;
            overflow-y: auto;
            display: flex;
            flex-direction: column;
            gap: 14px;
        }
        .ytc-sec-title {
            margin: 0 0 6px;
            font-size: 12.5px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.4px;
            color: #e60303;
        }
        .ytc-group {
            display: flex;
            flex-direction: column;
            gap: 6px;
            padding: 10px 12px;
            border-radius: 8px;
            background: rgba(128, 128, 128, 0.1);
        }
        .ytc-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            min-height: 26px;
            cursor: pointer;
        }
        .ytc-row span { flex: 1; font-size: 13.5px; }
        .ytc-row input {
            width: 17px;
            height: 17px;
            accent-color: #e60303;
            cursor: pointer;
            flex-shrink: 0;
        }
        .ytc-footer {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            padding: 12px 18px;
            border-top: 1px solid rgba(128, 128, 128, 0.25);
        }
        .ytc-footer-left { display: flex; gap: 8px; }
        .ytc-btn {
            border: 0;
            border-radius: 8px;
            padding: 8px 14px;
            font-size: 13px;
            font-weight: 600;
            cursor: pointer;
        }
        .ytc-btn-sec { background: rgba(128, 128, 128, 0.2); color: inherit; }
        .ytc-btn-pri { background: #e60303; color: #fff; }
    `;

    function closeSettings() {
        document.getElementById(MODAL_ID)?.remove();
    }

    function openSettings() {
        if (!document.body) return;
        closeSettings();
        if (!document.getElementById(MODAL_CSS_ID)) {
            const s = document.createElement('style');
            s.id = MODAL_CSS_ID;
            s.textContent = MODAL_CSS;
            (document.head || document.documentElement).appendChild(s);
        }

        const overlay = document.createElement('div');
        overlay.id = MODAL_ID;
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.addEventListener('click', e => {
            if (e.target === overlay) closeSettings();
        });

        const dialog = document.createElement('div');
        dialog.className = 'ytc-dialog';

        const header = document.createElement('div');
        header.className = 'ytc-header';
        const title = document.createElement('h2');
        title.className = 'ytc-title';
        title.textContent = 'Dọn dẹp giao diện YouTube';
        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'ytc-close';
        closeBtn.textContent = '✕';
        closeBtn.setAttribute('aria-label', 'Đóng');
        closeBtn.addEventListener('click', closeSettings);
        header.append(title, closeBtn);

        const body = document.createElement('div');
        body.className = 'ytc-body';
        const checkboxes = new Map();

        for (const section of SECTIONS) {
            const secEl = document.createElement('div');
            const secTitle = document.createElement('h3');
            secTitle.className = 'ytc-sec-title';
            secTitle.textContent = section.title;

            const group = document.createElement('div');
            group.className = 'ytc-group';

            for (const item of section.items) {
                const row = document.createElement('label');
                row.className = 'ytc-row';
                const label = document.createElement('span');
                label.textContent = item.label;
                const input = document.createElement('input');
                input.type = 'checkbox';
                input.checked = Boolean(cfg[item.key]);
                input.addEventListener('change', () => {
                    cfg[item.key] = input.checked;
                    applyAll();
                });
                checkboxes.set(item.key, input);
                row.append(label, input);
                group.appendChild(row);
            }

            secEl.append(secTitle, group);
            body.appendChild(secEl);
        }

        const setAll = value => {
            for (const item of ALL_ITEMS) {
                cfg[item.key] = value;
                checkboxes.get(item.key).checked = value;
            }
            applyAll();
        };

        const footer = document.createElement('div');
        footer.className = 'ytc-footer';

        const left = document.createElement('div');
        left.className = 'ytc-footer-left';
        const enableAllBtn = document.createElement('button');
        enableAllBtn.type = 'button';
        enableAllBtn.className = 'ytc-btn ytc-btn-sec';
        enableAllBtn.textContent = 'Bật tất cả';
        enableAllBtn.addEventListener('click', () => setAll(true));

        const disableAllBtn = document.createElement('button');
        disableAllBtn.type = 'button';
        disableAllBtn.className = 'ytc-btn ytc-btn-sec';
        disableAllBtn.textContent = 'Tắt tất cả';
        disableAllBtn.addEventListener('click', () => setAll(false));
        left.append(enableAllBtn, disableAllBtn);

        const doneBtn = document.createElement('button');
        doneBtn.type = 'button';
        doneBtn.className = 'ytc-btn ytc-btn-pri';
        doneBtn.textContent = 'Xong';
        doneBtn.addEventListener('click', closeSettings);

        footer.append(left, doneBtn);
        dialog.append(header, body, footer);
        overlay.appendChild(dialog);
        document.body.appendChild(overlay);
    }

    function init() {
        syncStyle();
        syncObserver();
        scanAll();
    }

    if (typeof GM_registerMenuCommand === 'function') {
        try { GM_registerMenuCommand('Dọn dẹp giao diện YouTube', openSettings); } catch {}
    }

    syncStyle();
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
    window.addEventListener('yt-navigate-finish', scanAll);
    window.addEventListener('yt-page-data-updated', scanAll);
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && document.getElementById(MODAL_ID)) closeSettings();
    });
})();
