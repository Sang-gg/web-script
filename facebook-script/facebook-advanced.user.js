// ==UserScript==
// @name         Facebook Advanced
// @namespace    https://www.facebook.com/S.A.C.L.B9F
// @version      1.3.2
// @description  Chặn quảng cáo/gợi ý/AI rác, khuếch đại âm lượng, PiP, mở rộng bình luận, làm sạch liên kết,...
// @author       Pan
// @match        https://www.facebook.com/*
// @match        https://web.facebook.com/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=facebook.com
// @run-at       document-start
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        unsafeWindow
// @updateURL    https://raw.githubusercontent.com/Sang-gg/web-script/main/facebook-script/facebook-advanced.user.js
// @downloadURL  https://raw.githubusercontent.com/Sang-gg/web-script/main/facebook-script/facebook-advanced.user.js
// @noframes
// ==/UserScript==

(() => {
  'use strict';

  // Ngăn khởi tạo trùng trong cùng một trang.
  const INSTANCE = Symbol.for('panx.fb-advanced');
  if (window[INSTANCE]) return;
  window[INSTANCE] = true;

  const STORE_KEY = 'pan.fbAdvanced.settings.v1';

  const DEFAULT_SETTINGS = Object.freeze({
    // Bảng tin
    hideSponsored: true,
    hideSuggested: true,
    hidePymk: true,
    hideReelsRow: false,
    hideStories: false,
    hideAiPosts: false,
    autoExpandPosts: false,
    keywords: '',
    widerFeed: false,
    feedWidth: '1000',

    // Video & Âm thanh
    volumeBoost: false,
    volumeGain: 2.0,
    keepSpeed: false,
    playbackSpeed: 1.0,
    holdReel2x: true,
    enablePiP: true,
    pauseOffscreen: false,
    keepControls: false,
    frameStepKeys: true,

    // Bình luận & Quyền riêng tư
    allComments: false,
    autoExpandReplies: false,
    cleanLinks: true,
    directLinks: true,
    screenshotMode: false,
    blockStorySeen: false,

    // Giao diện
    amoledDark: false,
    hideActiveDots: false,
    hideTabBadges: false,
    noTransitions: false,
    hideMetaPromos: false,
    collapsibleLeftSidebar: true,
    leftSidebarCollapsed: false,
    hideRightSidebar: false,
    customCss: '',

    // Hệ thống
    debug: false
  });

  function readRawStore() {
    try {
      if (typeof GM_getValue === 'function') return GM_getValue(STORE_KEY, null);
    } catch { /* fallback */ }
    try {
      const raw = localStorage.getItem(STORE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function writeRawStore(value) {
    try {
      if (typeof GM_setValue === 'function') {
        GM_setValue(STORE_KEY, value);
        return true;
      }
    } catch { /* fallback */ }
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  function normalizeSettings(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const out = { ...DEFAULT_SETTINGS };
    for (const [key, fallback] of Object.entries(DEFAULT_SETTINGS)) {
      if (!Object.hasOwn(src, key)) continue;
      const val = src[key];
      if (typeof fallback === 'boolean') {
        if (typeof val === 'boolean') out[key] = val;
      } else if (typeof fallback === 'number') {
        const validNum = typeof val === 'number' || (typeof val === 'string' && val.trim() !== '');
        if (validNum && Number.isFinite(Number(val))) out[key] = Number(val);
      } else if (typeof fallback === 'string') {
        if (typeof val === 'string') out[key] = val;
      }
    }
    out.volumeGain = Math.min(4, Math.max(1, out.volumeGain));
    out.playbackSpeed = Math.min(3, Math.max(0.5, out.playbackSpeed));
    if (!['800', '900', '1000', '1200', '1400', 'full'].includes(out.feedWidth)) out.feedWidth = '1000';
    return out;
  }

  const settings = normalizeSettings(readRawStore());
  const listeners = new Set();
  const stats = { sponsored: 0, suggested: 0, pymk: 0, reels: 0, ai: 0, keyword: 0 };
  const totalHidden = () => Object.values(stats).reduce((sum, n) => sum + n, 0);

  const log = (...args) => settings.debug && console.log('[FB-Adv]', ...args);

  function saveSettings(patch) {
    const next = normalizeSettings({ ...settings, ...patch });
    Object.assign(settings, next);
    writeRawStore(settings);
    for (const fn of listeners) {
      try { fn(settings); } catch (err) { log('Listener lỗi:', err); }
    }
  }

  const TRACKING_PARAMS = [
    'fbclid', 'mibextid', 'ref', 'ref_src', 'ref_url',
    '__cft__', '__tn__', '__eep__', '__xts__', 'paipv', 'eav',
    'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content',
    'gclid', 'dclid', 'mc_cid', 'mc_eid', 'igshid', 'si'
  ];

  function unwrapFacebookLink(rawHref, base = location.href) {
    try {
      const u = new URL(rawHref, base);
      if (/^(?:l|lm)\.facebook\.com$/i.test(u.hostname) && u.pathname.startsWith('/l.php')) {
        const target = u.searchParams.get('u');
        if (!target) return null;
        const parsed = new URL(target);
        return /^https?:$/i.test(parsed.protocol) ? target : null;
      }
    } catch { /* ignore */ }
    return null;
  }

  function cleanUrl(rawHref, base = location.href) {
    try {
      const u = new URL(rawHref, base);
      if (!/^https?:$/i.test(u.protocol)) return rawHref;
      let changed = false;
      for (const param of [...u.searchParams.keys()]) {
        if (TRACKING_PARAMS.some((t) => param === t || param.startsWith(t + '['))) {
          u.searchParams.delete(param);
          changed = true;
        }
      }
      return changed ? u.toString() : rawHref;
    } catch {
      return rawHref;
    }
  }

  function isEditable(el) {
    if (!el) return false;
    return /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)
      || el.isContentEditable
      || Boolean(el.closest?.('[role="textbox"]'));
  }

  function visibleArea(el) {
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return 0;
    const w = Math.max(0, Math.min(r.right, innerWidth) - Math.max(r.left, 0));
    const h = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0));
    return w * h;
  }

  function onDomReady(fn) {
    if (document.body) fn();
    else document.addEventListener('DOMContentLoaded', fn, { once: true });
  }

  function isHomePage() {
    return location.pathname === '/' || location.pathname === '/home.php';
  }

  // Tạo phần tử nhanh, an toàn (không dùng innerHTML cho dữ liệu ngoài).
  function el(tag, attrs = null, ...children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v == null || v === false) continue;
        if (k === 'class') node.className = v;
        else if (k === 'text') node.textContent = v;
        else if (k === 'style') node.style.cssText = v;
        else if (k === 'dataset') Object.assign(node.dataset, v);
        else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
        else if (k === 'checked' || k === 'disabled' || k === 'selected' || k === 'value') node[k] = v;
        else node.setAttribute(k, String(v));
      }
    }
    for (const child of children.flat()) {
      if (child == null || child === false) continue;
      node.append(child instanceof Node ? child : document.createTextNode(String(child)));
    }
    return node;
  }

  // Biểu tượng Halo Ring (tham chiếu assets/hud/halo-ring.svg — Blue Archive)
  function svgEl(tag, attrs = {}) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
    return node;
  }

  // Biểu tượng Halo Reticle chuyển sang SVG từ ảnh của Pan (Blue Archive)
  function haloSvg(size = 24) {
    const svg = svgEl('svg', { viewBox: '0 0 128 128', width: size, height: size, fill: 'none', 'aria-hidden': 'true' });
    svg.append(
      // Vòng Halo trên (evenodd để lõi trong suốt)
      svgEl('path', { fill: 'currentColor', 'fill-rule': 'evenodd', d: 'M25.5 26a38.5 7.8 0 1 0 77 0a38.5 7.8 0 1 0 -77 0ZM31.5 26a32.5 5.4 0 1 1 65 0a32.5 5.4 0 1 1 -65 0Z' }),
      // 3 vòng tròn đồng tâm
      svgEl('circle', { cx: 64, cy: 67, r: 33.8, stroke: 'currentColor', 'stroke-width': 2.2 }),
      svgEl('circle', { cx: 64, cy: 67, r: 28.6, stroke: 'currentColor', 'stroke-width': 1.1, 'stroke-opacity': 0.9 }),
      svgEl('circle', { cx: 64, cy: 67, r: 25.3, stroke: 'currentColor', 'stroke-width': 3.2 }),
      // 4 mũi nhỏ chéo bên trong vòng tròn
      svgEl('polygon', { fill: 'currentColor', points: '75.8,55.2 80.5,48.6 82.2,50.3' }),
      svgEl('polygon', { fill: 'currentColor', points: '52.2,55.2 47.5,48.6 45.8,50.3' }),
      svgEl('polygon', { fill: 'currentColor', points: '75.8,78.8 80.5,85.4 82.2,83.7' }),
      svgEl('polygon', { fill: 'currentColor', points: '52.2,78.8 47.5,85.4 45.8,83.7' }),
      // Ngôi sao 4 cánh trung tâm có lỗ tròn trong suốt (evenodd)
      svgEl('path', { fill: 'currentColor', 'fill-rule': 'evenodd', d: 'M64 43 Q66.5 64.5 88 67 Q66.5 69.5 64 91 Q61.5 69.5 40 67 Q61.5 64.5 64 43 ZM64 62.6a4.4 4.4 0 1 0 0 8.8a4.4 4.4 0 1 0 0 -8.8Z' }),
      // 4 gai tâm ngắm nhọn 4 hướng (đỉnh trên tách nhẹ qua vòng Halo)
      svgEl('path', { fill: 'currentColor', d: 'M62.8 18.2L63.3 5.5L64 2L64.7 5.5L65.2 18.2ZM62.6 58L62.9 21.8L65.1 21.8L65.4 58Z' }),
      svgEl('path', { fill: 'currentColor', d: 'M62.6 76L62.9 119.5L64 125.5L65.1 119.5L65.4 76Z' }),
      svgEl('path', { fill: 'currentColor', d: 'M55 65.6L9.5 65.9L3 67L9.5 68.1L55 68.4Z' }),
      svgEl('path', { fill: 'currentColor', d: 'M73 65.6L118.5 65.9L125 67L118.5 68.1L73 68.4Z' })
    );
    return svg;
  }

  // Họa tiết góc phải (tham chiếu assets/decorations/corner-decoration.svg)
  function cornerDecorSvg() {
    const svg = svgEl('svg', { viewBox: '0 0 220 120', width: 200, height: 108, fill: 'none', class: 'corner-decor', 'aria-hidden': 'true' });
    svg.append(
      svgEl('polygon', { points: '60,0 220,0 220,120 160,0', fill: '#36A9E8', 'fill-opacity': 0.1 }),
      svgEl('polygon', { points: '124,0 144,0 220,82 220,98', fill: '#53D4F5', 'fill-opacity': 0.14 }),
      svgEl('polygon', { points: '164,16 186,16 178,24 156,24', fill: '#36A9E8', 'fill-opacity': 0.6 }),
      svgEl('polygon', { points: '192,16 204,16 196,24 184,24', fill: '#F4C65D', 'fill-opacity': 0.72 }),
      svgEl('path', { d: 'M192 10V34M204 22H180', stroke: 'currentColor', 'stroke-opacity': 0.25, 'stroke-width': 1.2 })
    );
    return svg;
  }

  // 4 vạch hệ chiến đấu Blue Archive: Explosive / Piercing / Mystic / Sonic
  function combatTypesSvg(width = 88) {
    const h = Math.round((width * 24) / 160);
    const svg = svgEl('svg', { viewBox: '0 0 160 24', width, height: h, fill: 'none', 'aria-hidden': 'true' });
    svg.append(
      svgEl('polygon', { points: '10,4 40,4 32,20 2,20', fill: '#DF5866' }),
      svgEl('polygon', { points: '48,4 78,4 70,20 40,20', fill: '#D89B2B' }),
      svgEl('polygon', { points: '86,4 116,4 108,20 78,20', fill: '#36A9E8' }),
      svgEl('polygon', { points: '124,4 154,4 146,20 116,20', fill: '#8D58C9' })
    );
    return svg;
  }

  const styleTag = document.createElement('style');
  styleTag.id = 'pan-fb-adv-style';

  function buildPageCss() {
    const rules = [
      // Ẩn bài viết đã lọc
      '[data-pan-hidden] { display: none !important; }'
    ];

    if (settings.amoledDark) {
      rules.push(`.__fb-dark-mode {
        --web-wash: #000000 !important;
        --wash: #000000 !important;
        --surface-background: #000000 !important;
        --card-background: #000000 !important;
        --nav-bar-background: #000000 !important;
        --messenger-card-background: #000000 !important;
        --card-background-flat: #121212 !important;
        --comment-background: #121212 !important;
        --input-background: #121212 !important;
        --popover-background: #181818 !important;
      }`);
    }

    if (settings.hideActiveDots) {
      rules.push('svg circle[fill="#31a24c" i], [aria-label="Đang hoạt động" i][role="img"], [aria-label="Active Now" i][role="img"], [data-pan-active-dot] { opacity: 0 !important; pointer-events: none !important; }');
    }

    if (settings.hideTabBadges) {
      rules.push('[role="banner"] a span[aria-label*="chưa đọc" i], [role="banner"] a span[aria-label*="unread" i] { display: none !important; }');
    }

    if (settings.noTransitions) {
      rules.push('*, *::before, *::after { transition-duration: 0.001ms !important; animation-duration: 0.001ms !important; scroll-behavior: auto !important; }');
    }

    if (settings.screenshotMode) {
      rules.push(`
        svg:has(image):not(a[href*="/games/"] svg, a[href*="/gaming/"] svg, a[href*="/play/"] svg, a[href*="apps.facebook.com"] svg),
        img[data-imgperflogname="profileCoverPhoto"],
        [role="gridcell"] a[href*="/messages/"] img,
        [role="gridcell"] a[href*="/stories/"] img { filter: blur(8px) !important; }
        [data-ad-rendering-role="profile_name"],
        [data-pan-blur],
        a[href*="/user/"],
        a[href*="profile.php"],
        a[href*="/people/"],
        [role="main"] h1,
        [aria-posinset] :is(h2, h3, h4) a[href*="/groups/"],
        :is([role="navigation"][aria-label="Lối tắt" i], [role="navigation"][aria-label="Shortcuts" i], [role="dialog"], [role="menu"]) :is(a[role="link"], [role="button"]):has(svg image):not([href*="/games/"], [href*="/gaming/"], [href*="/play/"], [href*="apps.facebook.com"]) span,
        [role="gridcell"] a[href*="/messages/"] span[dir="auto"],
        [role="gridcell"] a[href*="/stories/"] span[dir="auto"],
        [role="region"][aria-label="Tin"] a[href*="/stories/"] span,
        [role="region"][aria-label="Stories"] a[href*="/stories/"] span { filter: blur(5px) !important; }
      `);
    }

    if (settings.hideStories) {
      rules.push('[aria-label="Tin"], [aria-label="Stories"], [role="region"][aria-label="Stories"], [role="region"][aria-label="Tin"] { display: none !important; }');
    }

    if (settings.hideMetaPromos) {
      rules.push(`
        a[href*="meta.ai"], a[href*="ai.meta.com"], a[href*="/ad_center/"], a[href*="business.facebook.com"],
        [role="navigation"] li:has(a[href*="meta.ai"]):not(:has(ul)),
        [role="navigation"] li:has(a[href*="ai.meta.com"]):not(:has(ul)),
        [role="navigation"] li:has(a[href*="/ad_center/"]):not(:has(ul)),
        [role="navigation"] li:has(a[href*="business.facebook.com"]):not(:has(ul)) { display: none !important; }
      `);
    }

    if (settings.widerFeed && isHomePage()) {
      const w = settings.feedWidth === 'full' ? '100%' : `${settings.feedWidth}px`;
      rules.push(`
        [data-pan-wide] { box-sizing: border-box !important; width: ${w} !important; max-width: 100% !important; }
        [data-pan-wide-fill] { width: auto !important; max-width: 100% !important; }
        [data-pan-folded] { flex: 0 0 0px !important; width: 0 !important; min-width: 0 !important; max-width: 0 !important; margin: 0 !important; padding: 0 !important; border: 0 !important; overflow: hidden !important; }
      `);
    }

    if (settings.keepControls) {
      rules.push('video ~ div { opacity: 1 !important; visibility: visible !important; }');
    }

    if (settings.collapsibleLeftSidebar) {
      rules.push(`
        [data-pan-header-shifted] { left: 56px !important; }
        [data-pan-left-sidebar] {
          transition: width .15s ease, min-width .15s ease, max-width .15s ease, flex-basis .15s ease !important;
        }
        [data-pan-left-collapsed] {
          flex: 0 0 68px !important;
          width: 68px !important;
          min-width: 68px !important;
          max-width: 68px !important;
        }
        [data-pan-left-collapsed] :is(h3, footer, [role="contentinfo"]) {
          display: none !important;
        }
        [data-pan-left-collapsed] div:has(h3):not(:has(ul)):not(:has(a)):not(:has([role="separator"])) {
          display: none !important;
        }
        [data-pan-left-collapsed] [role="separator"] {
          margin: 8px 12px !important;
          width: auto !important;
        }
        [data-pan-left-collapsed] div:has(> a[role="link"], > [role="button"]) {
          padding-left: 0 !important;
          padding-right: 0 !important;
          justify-content: center !important;
        }
        [data-pan-left-collapsed] :is(a[role="link"], [role="button"]) {
          width: 52px !important;
          min-width: 52px !important;
          max-width: 52px !important;
          margin: 0 auto !important;
          display: flex !important;
          justify-content: center !important;
          align-items: center !important;
          position: relative !important;
        }
        [data-pan-left-collapsed] :is(a[role="link"], [role="button"]) > div:first-child {
          margin: 0 !important;
          padding: 0 !important;
          width: auto !important;
          justify-content: center !important;
        }
        [data-pan-left-collapsed] :is(a[role="link"], [role="button"]) > div:first-child > div:first-child {
          width: auto !important;
          justify-content: center !important;
        }
        [data-pan-left-collapsed] :is(a[role="link"], [role="button"]) > div:first-child > div:first-child > div:first-child {
          width: auto !important;
          padding: 6px 0 !important;
          margin: 0 !important;
          justify-content: center !important;
        }
        [data-pan-left-collapsed] :is(a[role="link"], [role="button"]) > div:first-child > div:first-child > div:nth-child(2) {
          display: none !important;
        }
      `);
    }

    if (settings.hideRightSidebar) {
      rules.push('#right_rail_container[role="complementary"]:not(:has([contenteditable="true"][role="textbox"])) { display: none !important; }');
    }

    if (settings.customCss.trim()) {
      rules.push(settings.customCss);
    }

    return rules.join('\n');
  }

  function applyPageCss() {
    styleTag.textContent = buildPageCss();
    if (!styleTag.isConnected) (document.head || document.documentElement)?.append(styleTag);
  }

  applyPageCss();

  const SPONSORED_LABELS = ['được tài trợ', 'sponsored', 'publicidad', 'sponsorisé', 'gesponsert'];
  const SUGGESTED_LABELS = ['gợi ý cho bạn', 'suggested for you', 'vì bạn đã xem', 'because you watched', 'vì bạn quan tâm'];
  const PYMK_LABELS = ['những người bạn có thể biết', 'people you may know'];
  const REELS_ROW_LABELS = ['reels và video ngắn', 'reels and short videos'];
  const AI_LABELS = ['được tạo bằng ai', 'ai-generated', 'made with ai', 'thông tin về ai', 'ai info'];
  const EXPAND_POST_LABELS = ['xem thêm', 'see more'];
  const EXPAND_REPLY_RE = /^(?:xem\s+(?:thêm|tất\s+cả|\d+)\s+(?:\d+\s+)?phản\s+hồi|view\s+(?:more|all|\d+)\s+(?:\d+\s+)?repl(?:y|ies)|.+?\s+(?:đã\s+trả\s+lời|replied)\s*·\s*\d+\s+(?:phản\s+hồi|repl(?:y|ies))\b)/;

  let inspectedPosts = new WeakSet();
  let postAttempts = new WeakMap();
  const expandedButtons = new WeakSet();
  let compiledKeywords = [];
  let keywordsCache = null;

  function getCompiledKeywords() {
    if (keywordsCache === settings.keywords) return compiledKeywords;
    keywordsCache = settings.keywords;
    compiledKeywords = settings.keywords
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#'))
      .map((line) => {
        if (line.startsWith('re:')) {
          const expr = line.slice(3).trim();
          if (expr.startsWith('/')) {
            const m = expr.match(/^\/(.+)\/([gimsuy]*)$/);
            if (!m) return null;
            try {
              return new RegExp(m[1], m[2].replace(/[gy]/g, ''));
            } catch {
              return null;
            }
          }
          try {
            return new RegExp(expr, 'i');
          } catch {
            return null;
          }
        }
        return line.toLowerCase();
      })
      .filter(Boolean);
    return compiledKeywords;
  }

  const NOT_BADGE_AREA = '[data-ad-rendering-role="story_message"], [data-ad-rendering-role="title"], [data-ad-rendering-role="description"], [data-ad-rendering-role="like_button"], [data-ad-rendering-role="comment_button"], [data-ad-rendering-role="share_button"], [data-ad-rendering-role^="cta"], [data-ad-rendering-role="profile_name"]';

  function resolveUseTexts(useEl) {
    const out = [];
    const seen = new Set();
    let queue = [useEl.getAttribute('href') || useEl.getAttribute('xlink:href') || ''];
    for (let hop = 0; hop < 20 && queue.length; hop++) {
      const next = [];
      for (const ref of queue) {
        if (!ref.startsWith('#')) continue;
        const id = ref.slice(1);
        if (!id || seen.has(id)) continue;
        seen.add(id);
        const target = document.getElementById(id);
        if (!target) continue;
        const uses = target.localName === 'use' ? [target] : target.querySelectorAll('use');
        if (target.localName === 'text' || (!uses.length && target.textContent)) {
          out.push(target.textContent);
        }
        for (const inner of uses) {
          next.push(inner.getAttribute('href') || inner.getAttribute('xlink:href') || '');
        }
      }
      queue = next;
    }
    return out;
  }

  const normalizeLabel = (text) => (text || '').replace(/[\u200b-\u200f\u2060\ufeff]/g, '').trim().toLowerCase();

  function hasExactBadge(root, labels) {
    // 1. Nhãn aria-label trực tiếp
    for (const node of root.querySelectorAll('a[aria-label], span[aria-label]')) {
      if (node.closest(NOT_BADGE_AREA)) continue;
      const label = normalizeLabel(node.getAttribute('aria-label'));
      if (label && labels.some((l) => label === l)) return true;
    }
    // 2. aria-labelledby trỏ sang thẻ ẩn ngoài bài viết (Facebook anti-adblock)
    for (const node of root.querySelectorAll('[aria-labelledby]')) {
      if (node.closest(NOT_BADGE_AREA)) continue;
      const ids = (node.getAttribute('aria-labelledby') || '').trim().split(/\s+/);
      for (const id of ids) {
        const target = id && document.getElementById(id);
        if (!target || target.matches('h1, h2, h3, h4, [role="heading"]') || target.querySelector('h1, h2, h3, h4, [role="heading"]')) continue;
        const text = normalizeLabel(target.textContent);
        if (text && text.length <= 40 && labels.some((l) => text === l)) return true;
      }
    }
    // 3. SVG <text> hoặc chuỗi <use xlink:href="#SvgWml..."> (Facebook dùng tới 12+ bước nối)
    for (const svg of root.querySelectorAll('svg')) {
      if (svg.closest(NOT_BADGE_AREA)) continue;
      for (const t of svg.querySelectorAll('text')) {
        const text = normalizeLabel(t.textContent);
        if (text && labels.some((l) => text === l)) return true;
      }
      for (const use of svg.querySelectorAll('use')) {
        for (const raw of resolveUseTexts(use)) {
          const text = normalizeLabel(raw);
          if (text && text.length <= 40 && labels.some((l) => text === l)) return true;
        }
      }
    }
    // 4. Liên kết minh bạch quảng cáo /ads/about/
    if (labels === SPONSORED_LABELS) {
      for (const a of root.querySelectorAll('a[href*="/ads/about"]')) {
        if (!a.closest(NOT_BADGE_AREA)) return true;
      }
    }
    // 5. Tiêu đề chính xác (PYMK, Reels...)
    const header = root.querySelector('h2, h3, h4, [role="heading"]');
    if (!header) return false;
    const headerText = normalizeLabel(header.innerText || header.textContent);
    return labels.some((l) => headerText === l);
  }

  function classifyPost(post) {
    if (settings.hideSponsored && hasExactBadge(post, SPONSORED_LABELS)) return 'sponsored';

    const rawText = (post.innerText || '').replace(/\u2060/g, '');
    // Loại bỏ dòng "Facebook" giả mà Facebook chèn để làm lệch topSlice
    const topSlice = rawText
      .split(/\r?\n/)
      .filter((line) => line.trim().toLowerCase() !== 'facebook')
      .join('\n')
      .slice(0, 600)
      .toLowerCase();
    if (settings.hidePymk && PYMK_LABELS.some((l) => topSlice.includes(l))) return 'pymk';
    if (settings.hideReelsRow && (
      REELS_ROW_LABELS.some((l) => topSlice.includes(l))
      || Boolean(post.querySelector('[role="grid"][aria-label="Reels" i], [role="region"][aria-label="Reels" i]'))
      || (Boolean(post.querySelector('a[href*="/reel/"]')) && [...post.querySelectorAll('h2, h3, h4, [role="heading"]')].some((h) => (h.innerText || h.textContent || '').trim().toLowerCase() === 'reels'))
    )) return 'reels';
    if (settings.hideSuggested && SUGGESTED_LABELS.some((l) => topSlice.includes(l))) return 'suggested';
    if (settings.hideAiPosts && AI_LABELS.some((l) => topSlice.includes(l))) return 'ai';

    const kws = getCompiledKeywords();
    if (kws.length) {
      const fullText = rawText.toLowerCase();
      for (const kw of kws) {
        if (kw instanceof RegExp ? kw.test(rawText) : fullText.includes(kw)) return 'keyword';
      }
    }
    return null;
  }

  function scanFeed() {
    const posts = document.querySelectorAll('[aria-posinset], [role="feed"] > div');
    for (const post of posts) {
      if (post.hasAttribute('data-pan-hidden') || post.closest('[data-pan-hidden]')) continue;
      // Tránh quét và đếm trùng wrapper ngoài chứa nhiều/một [aria-posinset] bên trong.
      if (!post.matches('[aria-posinset]') && post.querySelector('[aria-posinset]')) continue;
      // Bỏ qua wrapper rỗng hoặc quá nhỏ
      if (!post.textContent || post.textContent.length < 15) continue;

      if (!inspectedPosts.has(post)) {
        const reason = classifyPost(post);
        if (reason) {
          post.setAttribute('data-pan-hidden', reason);
          stats[reason] = (stats[reason] || 0) + 1;
          inspectedPosts.add(post);
          updateBadge();
          continue;
        }
        // Thử lại khi Facebook hydrate muộn aria-labelledby / <svg><use>.
        const tries = (postAttempts.get(post) ?? 0) + 1;
        postAttempts.set(post, tries);
        if (tries >= 8) inspectedPosts.add(post);
      }
    }

    if (settings.autoExpandPosts) {
      const postBtns = document.querySelectorAll('[aria-posinset] :is([role="button"], button), [role="feed"] :is([role="button"], button)');
      for (const btn of postBtns) {
        if (expandedButtons.has(btn) || btn.closest('[data-pan-hidden]')) continue;
        const txt = normalizeLabel(btn.textContent);
        if (!txt || txt.length > 40) continue;
        if (EXPAND_POST_LABELS.includes(txt) && visibleArea(btn) > 0) {
          expandedButtons.add(btn);
          btn.click();
        }
      }
    }

    if (settings.autoExpandReplies) {
      const replyBtns = document.querySelectorAll('[aria-posinset] :is([role="button"], button), [role="feed"] :is([role="button"], button), [role="dialog"] :is([role="button"], button), [role="complementary"] :is([role="button"], button), [role="main"] :is([role="button"], button)');
      for (const btn of replyBtns) {
        if (expandedButtons.has(btn) || btn.closest('[data-pan-hidden], [role="navigation"], [role="banner"]')) continue;
        const txt = (btn.textContent || '').replace(/[\u00a0\u200b-\u200f\u2060\ufeff]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
        if (!txt || txt.length > 120) continue;
        if (EXPAND_REPLY_RE.test(txt) && visibleArea(btn) > 0) {
          expandedButtons.add(btn);
          btn.click();
        }
      }
    }

    scanRightRail();
    if (settings.widerFeed && isHomePage()) applyWiderFeed();
    else clearWiderFeed();
    scanActiveDots();
    scanScreenshotExtras();
    updateStatsView();
  }

  function scanRightRail() {
    if (!settings.hideSponsored) return;
    for (const col of document.querySelectorAll('[role="complementary"]')) {
      for (const sec of col.querySelectorAll('section')) {
        if (sec.hasAttribute('data-pan-hidden') || sec.closest('[data-pan-hidden]')) continue;
        const heading = sec.querySelector('h2, h3, h4, [role="heading"]');
        const txt = normalizeLabel(heading?.innerText || heading?.textContent);
        if (txt && SPONSORED_LABELS.some((l) => txt === l)) {
          sec.setAttribute('data-pan-hidden', 'sponsored');
          stats.sponsored = (stats.sponsored || 0) + 1;
          updateBadge();
        }
      }
    }
  }

  const ACTIVE_DOT_LABELS = ['chỉ báo trạng thái online', 'online status indicator', 'đang hoạt động', 'active now'];
  function scanActiveDots() {
    if (!settings.hideActiveDots) {
      document.querySelectorAll('[data-pan-active-dot]').forEach((n) => n.removeAttribute('data-pan-active-dot'));
      return;
    }
    for (const dot of document.querySelectorAll('span[data-visualcompletion="ignore"], div[data-visualcompletion="ignore"]')) {
      if (dot.hasAttribute('data-pan-active-dot') || dot.closest?.('[data-pan-active-dot]')) continue;
      if (dot.querySelector('a, img, video, [role="link"], span[data-visualcompletion="ignore"], div[data-visualcompletion="ignore"]')) continue;
      const txt = (dot.textContent || '').trim().toLowerCase();
      if (!txt || txt.length > 80) continue;
      if (ACTIVE_DOT_LABELS.some((l) => txt.includes(l))) {
        const wrap = dot.parentElement;
        if (wrap && (wrap.textContent || '').trim().length <= 80 && !wrap.querySelector('a, img, video, [role="link"]')) {
          wrap.setAttribute('data-pan-active-dot', '');
        } else {
          dot.setAttribute('data-pan-active-dot', '');
        }
      }
    }
  }

  function scanScreenshotExtras() {
    if (!settings.screenshotMode) {
      document.querySelectorAll('[data-pan-blur]').forEach((n) => n.removeAttribute('data-pan-blur'));
      return;
    }
    // Làm mờ lời nhắc soạn bài chứa tên người dùng (vd: "Sang ơi, bạn đang nghĩ gì thế?")
    for (const btn of document.querySelectorAll('[role="main"] [role="button"]')) {
      if (btn.hasAttribute('data-pan-blur')) continue;
      const txt = (btn.textContent || '').trim().toLowerCase();
      if (txt && txt.length <= 80 && /(?:bạn đang nghĩ gì|on your mind)/.test(txt)) {
        btn.setAttribute('data-pan-blur', '');
      }
    }
  }

  function clearWiderFeed() {
    document.querySelectorAll('[data-pan-wide]').forEach((n) => n.removeAttribute('data-pan-wide'));
    document.querySelectorAll('[data-pan-wide-fill]').forEach((n) => n.removeAttribute('data-pan-wide-fill'));
    document.querySelectorAll('[data-pan-folded]').forEach((n) => n.removeAttribute('data-pan-folded'));
  }

  function applyWiderFeed() {
    const main = document.querySelector('[role="main"]');
    const posts = main?.querySelectorAll('[aria-posinset]') ?? [];
    if (posts.length === 0) return;
    const last = posts[posts.length - 1];
    let list = posts[0].parentElement;
    while (list && list !== main && (!list.contains(last) || list.children.length < 2)) {
      list = list.parentElement;
    }
    if (!list || list === main) return;
    for (let block = list.parentElement; block && block !== main; block = block.parentElement) {
      block.setAttribute('data-pan-wide', '');
      if (getComputedStyle(block).display === 'block') {
        for (const kid of block.children) {
          if (kid.matches('[aria-posinset]') || kid.querySelector('[aria-posinset]')) continue;
          if (kid.getBoundingClientRect().width >= 300) kid.setAttribute('data-pan-wide-fill', '');
        }
      }
    }
    // Gấp cột phải nếu chỉ toàn quảng cáo đã bị ẩn (không còn nội dung nhìn thấy)
    for (const col of document.querySelectorAll('[role="complementary"]')) {
      if (settings.hideRightSidebar) continue;
      if (col.parentElement?.closest('[role="main"], [role="dialog"], [role="complementary"]')) continue;
      const hasText = Boolean(normalizeLabel(col.innerText));
      const hasMedia = [...col.querySelectorAll('img, svg, video, canvas, iframe')].some((m) => !m.closest('[data-pan-hidden]') && m.getClientRects().length > 0);
      if (!hasText && !hasMedia) col.setAttribute('data-pan-folded', '');
      else col.removeAttribute('data-pan-folded');
    }
  }

  function resetHiddenPosts() {
    document.querySelectorAll('[data-pan-hidden]').forEach((n) => n.removeAttribute('data-pan-hidden'));
    inspectedPosts = new WeakSet();
    postAttempts = new WeakMap();
    for (const k of Object.keys(stats)) stats[k] = 0;
    updateBadge();
    scheduleScan();
  }

  let audioCtx = null;
  let masterGain = null;
  let limiter = null;
  const hookedVideos = new WeakSet();
  const hookedStreams = new WeakSet();
  const pipPauseBackup = new WeakMap();

  const isMediaStream = (obj) => typeof MediaStream !== 'undefined' && obj instanceof MediaStream;
  const isMediaSourceOrBlob = (obj) => Boolean(obj) && (
    (typeof MediaSourceHandle !== 'undefined' && obj instanceof MediaSourceHandle)
    || (typeof MediaSource !== 'undefined' && obj instanceof MediaSource)
    || (typeof ManagedMediaSource !== 'undefined' && obj instanceof ManagedMediaSource)
    || (typeof Blob !== 'undefined' && obj instanceof Blob)
  );

  function ensureAudioContext() {
    if (!settings.volumeBoost) return null;
    if (audioCtx && audioCtx.state === 'closed') {
      audioCtx = null;
      masterGain = null;
      limiter = null;
    }
    if (audioCtx) return audioCtx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      audioCtx = new AC();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = settings.volumeBoost ? settings.volumeGain : 1;
      limiter = audioCtx.createDynamicsCompressor();
      limiter.threshold.value = -1;
      limiter.knee.value = 0;
      limiter.ratio.value = 20;
      limiter.attack.value = 0.003;
      limiter.release.value = 0.08;
      masterGain.connect(limiter);
      limiter.connect(audioCtx.destination);
      audioCtx.addEventListener('statechange', () => {
        if (audioCtx?.state === 'running') scanVideos();
      });
    } catch (err) {
      log('AudioContext lỗi:', err);
      return null;
    }
    return audioCtx;
  }

  function updateGainValue() {
    if (!masterGain) return;
    try { masterGain.gain.value = settings.volumeBoost ? settings.volumeGain : 1; } catch { /* ignore */ }
  }

  function isSafeAudioUrl(video, src) {
    if (!src) return false;
    if (src.startsWith('blob:') || src.startsWith('data:') || video.crossOrigin !== null) return true;
    try {
      return new URL(src, location.href).origin === location.origin;
    } catch {
      return false;
    }
  }

  function hookVideoAudio(video) {
    if (!settings.volumeBoost || !audioCtx || !masterGain || audioCtx.state !== 'running') return;
    const srcObj = video.srcObject;
    if (srcObj) {
      if (isMediaStream(srcObj) && !hookedStreams.has(srcObj)) {
        const tracks = srcObj.getAudioTracks();
        if (!tracks.length) return;
        try {
          const src = audioCtx.createMediaStreamSource(srcObj);
          src.connect(masterGain);
          hookedStreams.add(srcObj);
          video.muted = true;
        } catch (err) { log('MediaStream hook lỗi:', err); }
        return;
      }
      if (!isMediaSourceOrBlob(srcObj)) return;
    } else {
      const url = video.currentSrc || video.src;
      if (!isSafeAudioUrl(video, url)) return;
    }

    if (hookedVideos.has(video)) return;
    try {
      const src = audioCtx.createMediaElementSource(video);
      src.connect(masterGain);
      hookedVideos.add(video);
      log('Đã khuếch đại video:', srcObj ? srcObj.constructor?.name : 'media-url');
    } catch (err) {
      if (err?.name === 'InvalidStateError') hookedVideos.add(video);
      else log('MediaElement hook lỗi:', err);
    }
  }

  function scanVideos() {
    for (const v of document.querySelectorAll('video')) {
      if (settings.volumeBoost) hookVideoAudio(v);
      if (settings.keepSpeed && !holdState.active && Math.abs(v.playbackRate - settings.playbackSpeed) > 0.01) {
        v.playbackRate = settings.playbackSpeed;
      }
      if (settings.pauseOffscreen && !v.paused && document.pictureInPictureElement !== v && visibleArea(v) === 0) {
        v.pause();
      }
    }
  }

  function findActiveVideo() {
    const videos = [...document.querySelectorAll('video')];
    const playing = videos
      .filter((v) => !v.paused && !v.ended && v.readyState >= 1)
      .sort((a, b) => ((!b.muted && b.volume > 0) - (!a.muted && a.volume > 0)) || (visibleArea(b) - visibleArea(a)));
    if (playing[0]) return playing[0];
    return videos
      .filter((v) => v.readyState >= 1 && visibleArea(v) > 0)
      .sort((a, b) => visibleArea(b) - visibleArea(a))[0] || null;
  }

  async function togglePiP() {
    try {
      if (!document.pictureInPictureEnabled) {
        showToast('Trình duyệt không hỗ trợ PiP.');
        return;
      }
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
        return;
      }
      const video = findActiveVideo();
      if (!video) {
        showToast('Không tìm thấy video đang hiển thị.');
        return;
      }
      if (video.disablePictureInPicture) video.disablePictureInPicture = false;
      if (video.paused) await video.play().catch(() => {});
      await video.requestPictureInPicture();
    } catch (err) {
      showToast('Không bật được PiP: ' + (err?.name || 'lỗi'));
    }
  }

  document.addEventListener('enterpictureinpicture', (ev) => {
    const v = ev.target;
    if (!(v instanceof HTMLVideoElement) || pipPauseBackup.has(v)) return;
    const orig = v.pause;
    pipPauseBackup.set(v, Object.getOwnPropertyDescriptor(v, 'pause') ?? null);
    v.pause = function (...args) {
      if (document.pictureInPictureElement === this && (document.hidden || visibleArea(this) === 0)) return;
      return orig.apply(this, args);
    };
  }, true);

  document.addEventListener('leavepictureinpicture', (ev) => {
    const v = ev.target;
    if (!pipPauseBackup.has(v)) return;
    const own = pipPauseBackup.get(v);
    pipPauseBackup.delete(v);
    if (own) Object.defineProperty(v, 'pause', own);
    else delete v.pause;
  }, true);

  // Giữ chuột trên Reels để tua 2x
  const holdState = { active: false, timer: 0, video: null, prevRate: 1 };
  function clearHold() {
    clearTimeout(holdState.timer);
    if (holdState.active && holdState.video) {
      holdState.video.playbackRate = holdState.prevRate;
    }
    holdState.active = false;
    holdState.video = null;
  }

  window.addEventListener('pointerdown', (ev) => {
    if (settings.volumeBoost) {
      const c = ensureAudioContext();
      if (c && c.state !== 'running') c.resume().catch(() => {});
    }
    if (!settings.holdReel2x || ev.button !== 0 || !location.pathname.startsWith('/reel')) return;
    if (ev.target === uiHost || ev.target === navSlot || ev.target === leftToggleSlot || backdrop?.classList.contains('open')) return;
    if (ev.target?.closest?.('a, button, input, [role="button"], [role="slider"]')) return;
    const v = findActiveVideo();
    if (!v || v.paused) return;
    clearHold();
    holdState.timer = setTimeout(() => {
      holdState.active = true;
      holdState.video = v;
      holdState.prevRate = v.playbackRate;
      v.playbackRate = 2;
      showToast('Đang phát 2x');
    }, 300);
  }, { capture: true, passive: true });
  window.addEventListener('pointerup', clearHold, { capture: true, passive: true });
  window.addEventListener('pointercancel', clearHold, { capture: true, passive: true });
  window.addEventListener('blur', clearHold);
  window.addEventListener('contextmenu', clearHold, true);

  const commentHandled = new WeakSet();
  const commentAttempts = new WeakMap();
  let commentRunning = false;

  async function runAllComments() {
    if (!settings.allComments || commentRunning || document.hidden) return;
    if ([...document.querySelectorAll('[role="menu"]')].some((m) => m.getClientRects().length > 0)) return;
    const triggers = ['most relevant', 'phù hợp nhất', 'top comments', 'bình luận hàng đầu'];
    const targets = ['all comments', 'tất cả bình luận'];
    commentRunning = true;
    try {
      for (const btn of document.querySelectorAll('[role="button"], button')) {
        if (!settings.allComments || document.hidden) break;
        if (commentHandled.has(btn) || (commentAttempts.get(btn) ?? 0) >= 2) continue;
        if (btn.closest('[data-pan-hidden], [role="navigation"], [role="banner"]')) continue;
        const txt = normalizeLabel(btn.textContent);
        if (!txt || txt.length > 50 || !triggers.some((t) => txt === t)) continue;
        if (!btn.getClientRects().length) continue;

        const existingMenus = new Set(document.querySelectorAll('[role="menu"], [role="listbox"]'));
        commentAttempts.set(btn, (commentAttempts.get(btn) ?? 0) + 1);
        btn.click();

        let newMenus = [];
        for (let i = 0; i < 12; i++) {
          await new Promise((r) => setTimeout(r, 80));
          if (!settings.allComments || document.hidden) break;
          newMenus = [...document.querySelectorAll('[role="menu"], [role="listbox"]')].filter((m) => !existingMenus.has(m));
          if (newMenus.length) break;
        }
        let picked = null;
        let bestLen = Infinity;
        for (const root of newMenus) {
          for (const item of root.querySelectorAll('[role^="menuitem"], [role="option"]')) {
            const t = normalizeLabel(item.textContent);
            if (t && targets.some((x) => t.startsWith(x)) && item.getClientRects().length && t.length < bestLen) {
              picked = item;
              bestLen = t.length;
            }
          }
        }
        if (picked) {
          picked.click();
          commentHandled.add(btn);
        } else if (newMenus.length) {
          (document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
        }
      }
    } finally {
      commentRunning = false;
    }
  }

  function onLinkClick(ev) {
    if (!settings.cleanLinks && !settings.directLinks) return;
    if (ev.type === 'auxclick' && ev.button !== 1) return;
    const anchor = ev.target?.closest?.('a[href]');
    if (!anchor) return;
    const raw = anchor.getAttribute('href');
    if (!raw || raw.startsWith('#') || /^javascript:/i.test(raw.trim())) return;
    let next = raw;
    let unwrapped = null;
    if (settings.directLinks) {
      unwrapped = unwrapFacebookLink(next);
      if (unwrapped) next = unwrapped;
    }
    if (settings.cleanLinks) next = cleanUrl(next);
    if (next !== raw) anchor.setAttribute('href', next);
    if (unwrapped && settings.directLinks) {
      try {
        if (!/(?:^|\.)facebook\.com$/i.test(new URL(next).hostname)) ev.stopImmediatePropagation();
      } catch { /* ignore invalid URL */ }
    }
  }
  window.addEventListener('click', onLinkClick, true);
  window.addEventListener('auxclick', onLinkClick, true);

  // Chặn gửi trạng thái "Đã xem" Story Facebook qua fetch / XHR / sendBeacon
  const STORY_SEEN_RE = /stories_?(?:reader_?)?update_?seen_?state/i;

  function isStorySeenRequest(url, body) {
    const href = typeof url === 'string' ? url : url?.href;
    if (typeof href === 'string' && STORY_SEEN_RE.test(href)) return true;
    if (!body) return false;
    if (typeof body === 'string') return STORY_SEEN_RE.test(body);
    try {
      if (typeof body.get === 'function') {
        const friendly = body.get('fb_api_req_friendly_name');
        if (friendly != null && STORY_SEEN_RE.test(String(friendly))) return true;
        if (typeof body.entries === 'function') {
          for (const [, v] of body.entries()) {
            if (typeof v === 'string' && STORY_SEEN_RE.test(v)) return true;
          }
        }
        return false;
      }
      if (ArrayBuffer.isView(body) || body instanceof ArrayBuffer || Object.prototype.toString.call(body) === '[object ArrayBuffer]') {
        const bytes = ArrayBuffer.isView(body)
          ? new Uint8Array(body.buffer, body.byteOffset, Math.min(body.byteLength, 16384))
          : new Uint8Array(body, 0, Math.min(body.byteLength, 16384));
        return STORY_SEEN_RE.test(new TextDecoder('utf-8', { fatal: false }).decode(bytes));
      }
    } catch { /* ignore unreadable body */ }
    return false;
  }

  let storySeenHooked = false;
  function installStorySeenBlocker() {
    if (storySeenHooked) return;
    const page = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
    if (page.__panFbStorySeenHooked) { storySeenHooked = true; return; }
    page.__panFbStorySeenHooked = true;
    storySeenHooked = true;

    const mockObj = {
      data: {
        stories_update_seen_state: {
          success: true,
          __typename: 'StoriesUpdateSeenStateMutationResponse'
        }
      }
    };
    const mockText = JSON.stringify(mockObj);

    if (typeof page.fetch === 'function') {
      const origFetch = page.fetch;
      page.fetch = function (input, init) {
        if (settings.blockStorySeen) {
          const url = typeof input === 'string' ? input : input?.url;
          if (isStorySeenRequest(url, init?.body)) {
            log('Đã chặn "Đã xem" Story (fetch):', url);
            const Res = typeof page.Response === 'function' ? page.Response : Response;
            return Promise.resolve(new Res(mockText, {
              status: 200,
              statusText: 'OK',
              headers: { 'Content-Type': 'application/json; charset=utf-8' }
            }));
          }
        }
        return origFetch.apply(page, arguments);
      };
    }

    if (typeof page.XMLHttpRequest === 'function' && page.XMLHttpRequest.prototype) {
      const proto = page.XMLHttpRequest.prototype;
      const origOpen = proto.open;
      const origSend = proto.send;
      const reqMeta = new WeakMap();

      proto.open = function (method, url) {
        reqMeta.set(this, { method, url });
        return origOpen.apply(this, arguments);
      };

      proto.send = function (body) {
        const meta = reqMeta.get(this);
        if (settings.blockStorySeen && meta && isStorySeenRequest(meta.url, body)) {
          log('Đã chặn "Đã xem" Story (XHR):', meta.url);
          const respVal = this.responseType === 'json' ? mockObj : mockText;
          Object.defineProperty(this, 'readyState', { value: 4, configurable: true });
          Object.defineProperty(this, 'status', { value: 200, configurable: true });
          Object.defineProperty(this, 'statusText', { value: 'OK', configurable: true });
          Object.defineProperty(this, 'response', { value: respVal, configurable: true });
          if (this.responseType === '' || this.responseType === 'text') {
            Object.defineProperty(this, 'responseText', { value: mockText, configurable: true });
          }
          this.getResponseHeader = (name) => /^content-type$/i.test(String(name)) ? 'application/json; charset=utf-8' : null;
          this.getAllResponseHeaders = () => 'content-type: application/json; charset=utf-8\r\n';
          const Ev = typeof page.Event === 'function' ? page.Event : Event;
          setTimeout(() => {
            for (const name of ['readystatechange', 'load', 'loadend']) {
              try { this.dispatchEvent(new Ev(name)); } catch { /* ignore */ }
            }
          }, 0);
          return;
        }
        return origSend.apply(this, arguments);
      };
    }

    if (page.navigator && typeof page.navigator.sendBeacon === 'function') {
      const origBeacon = page.navigator.sendBeacon;
      page.navigator.sendBeacon = function (url, data) {
        if (settings.blockStorySeen && isStorySeenRequest(url, data)) {
          log('Đã chặn "Đã xem" Story (sendBeacon):', url);
          return true;
        }
        return origBeacon.apply(page.navigator, arguments);
      };
    }
  }
  if (settings.blockStorySeen) installStorySeenBlocker();

  const PLUS_GRID_DARK = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' fill='none'%3E%3Cpath d='M20 16.5v7M16.5 20h7' stroke='%234D789E' stroke-opacity='0.22' stroke-width='1'/%3E%3C/svg%3E\")";

  const UI_CSS = `
    :host {
      all: initial;
      font-family: "Segoe UI", "Noto Sans", system-ui, -apple-system, sans-serif;
      /* Dark — Kivotos Tactical Night */
      --bg: #101c30;
      --fg: #edf7ff;
      --muted: #9cb8d4;
      --primary: #53d4f5;
      --primary-fg: #10243a;
      --badge-fg: #10243a;
      --sidebar: #0d1829;
      --sidebar-strong: #09111f;
      --card: #192c46;
      --card-strong: #1f3554;
      --border: #486a8c;
      --border-strong: rgba(83, 212, 245, 0.55);
      --card-border: rgba(72, 106, 140, 0.72);
      --glow: rgba(83, 212, 245, 0.22);
      --input-bg: #0d1829;
      --backdrop: rgba(9, 17, 31, 0.68);
      --shadow: rgba(5, 11, 22, 0.55);
      /* Combat Types (semantic accents) */
      --explosive: #ff7180;
      --piercing: #f4c65d;
      --mystic: #53d4f5;
      --sonic: #c592ff;
      --success: #43d6a1;
      --grid-bg: ${PLUS_GRID_DARK};
      color: var(--fg);
    }
    * { box-sizing: border-box; scrollbar-width: thin; scrollbar-color: var(--border) var(--sidebar); }
    *::-webkit-scrollbar { width: 8px; height: 8px; }
    *::-webkit-scrollbar-track { background: var(--sidebar); }
    *::-webkit-scrollbar-thumb { background: var(--border); border-radius: 99px; border: 2px solid var(--sidebar); }
    *::-webkit-scrollbar-thumb:hover { background: var(--primary); }
    button:focus-visible, select:focus-visible, textarea:focus-visible, input:focus-visible, .switch input:focus-visible + .slider {
      outline: 2px solid var(--primary);
      outline-offset: 2px;
    }

    /* Toast góc dưới giữa */
    .toast {
      position: fixed;
      left: 50%;
      bottom: 28px;
      transform: translateX(-50%) translateY(14px);
      z-index: 2147483647;
      padding: 9px 16px;
      border-radius: 8px;
      border: 1.5px solid var(--primary);
      background: var(--card);
      color: var(--fg);
      font: 600 12.5px/1.35 inherit;
      box-shadow: 0 10px 26px var(--shadow);
      opacity: 0;
      pointer-events: none;
      transition: opacity .18s ease, transform .18s ease;
    }
    .toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }

    /* Overlay & Panel Schale OS */
    .backdrop {
      position: fixed;
      inset: 0;
      z-index: 2147483647;
      display: none;
      align-items: center;
      justify-content: center;
      background: var(--backdrop);
      backdrop-filter: blur(4px);
      padding: 16px;
    }
    .backdrop.open { display: flex; }

    .panel {
      position: relative;
      width: min(860px, 100%);
      max-height: min(650px, 90vh);
      display: grid;
      grid-template-rows: auto 1fr auto;
      border: 1.5px solid var(--border-strong);
      border-radius: 14px;
      background-color: var(--bg);
      background-image: var(--grid-bg);
      box-shadow: 0 22px 54px var(--shadow), 0 0 32px var(--glow);
      overflow: hidden;
      animation: popIn .18s cubic-bezier(.2, .9, .3, 1.15);
    }
    /* 4 góc L-bracket kiểu tactical-frame.svg */
    .corner { position: absolute; width: 16px; height: 16px; pointer-events: none; z-index: 4; border-color: var(--primary); border-style: solid; border-width: 0; }
    .corner.tl { top: 6px; left: 6px; border-top-width: 2px; border-left-width: 2px; }
    .corner.tr { top: 6px; right: 6px; border-top-width: 2px; border-right-width: 2px; }
    .corner.bl { bottom: 6px; left: 6px; border-bottom-width: 2px; border-left-width: 2px; }
    .corner.br { bottom: 6px; right: 6px; border-bottom-width: 2px; border-right-width: 2px; }

    /* Header Lobby + Corner Decoration */
    .hdr {
      position: relative;
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 14px 18px;
      border-bottom: 1.5px solid var(--border);
      background: linear-gradient(115deg, var(--sidebar) 0%, var(--bg) 60%, var(--card) 100%);
      overflow: hidden;
    }
    .corner-decor {
      position: absolute;
      top: 0;
      right: 0;
      pointer-events: none;
      color: var(--fg);
      opacity: 0.9;
    }
    .halo-badge {
      display: grid;
      place-items: center;
      width: 42px;
      height: 42px;
      border-radius: 11px;
      border: 1.5px solid var(--border-strong);
      background: var(--sidebar-strong);
      color: var(--fg);
      flex: 0 0 auto;
      position: relative;
      z-index: 1;
    }

    .brand { display: flex; flex-direction: column; gap: 3px; position: relative; z-index: 1; }
    .brand-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .brand h1 { margin: 0; font: 800 17px/1.1 inherit; letter-spacing: .2px; color: var(--fg); }
    .os-tag {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 4px;
      border: 1.5px solid var(--primary);
      background: var(--glow);
      color: var(--primary);
      font: 800 10px/1.2 inherit;
      letter-spacing: .6px;
      transform: skewX(-10deg);
    }
    .subtitle { font: 500 11.5px/1.2 inherit; color: var(--muted); }

    .hdr-right { margin-left: auto; display: flex; align-items: center; gap: 8px; position: relative; z-index: 1; }
    .search {
      width: 175px;
      padding: 7px 11px;
      border-radius: 8px;
      border: 1.5px solid var(--border);
      background: var(--input-bg);
      color: var(--fg);
      font: 500 12.5px/1.2 inherit;
      outline: none;
    }
    .search::placeholder { color: var(--muted); }
    .search:focus { border-color: var(--primary); }
    .icon-btn {
      height: 32px;
      min-width: 32px;
      padding: 0 9px;
      border-radius: 8px;
      border: 1.5px solid var(--border);
      background: var(--card);
      color: var(--fg);
      font: 700 12px/1 inherit;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      transition: background .12s ease, border-color .12s ease, color .12s ease;
    }
    .icon-btn:hover { border-color: var(--primary); background: var(--primary); color: var(--primary-fg); }

    /* Body 2 cột: sidebar Schale OS + nội dung thoáng (MomoTalk card style) */
    .body {
      display: grid;
      grid-template-columns: 192px 1fr;
      min-height: 0;
    }
    .nav {
      padding: 12px 10px;
      border-right: 1.5px solid var(--border);
      background: var(--sidebar);
      display: flex;
      flex-direction: column;
      gap: 5px;
      overflow-y: auto;
    }
    .nav-label {
      padding: 4px 10px 6px;
      font: 800 10px/1.2 inherit;
      letter-spacing: 1px;
      text-transform: uppercase;
      color: var(--muted);
    }
    .tab {
      position: relative;
      display: flex;
      align-items: center;
      width: 100%;
      padding: 9px 12px;
      border-radius: 8px;
      border: 1.5px solid transparent;
      background: transparent;
      color: var(--muted);
      font: 700 12.5px/1.2 inherit;
      text-align: left;
      cursor: pointer;
      transition: background .12s ease, color .12s ease, border-color .12s ease;
    }
    .tab > span { display: inline-flex; align-items: center; gap: 8px; }
    .tab::before {
      content: "";
      position: absolute;
      left: 0;
      top: 7px;
      bottom: 7px;
      width: 3px;
      border-radius: 2px;
      background: var(--primary);
      opacity: 0;
      transition: opacity .12s ease;
    }
    .tab:hover { background: var(--card); color: var(--fg); }
    .tab.active {
      background: var(--card);
      border-color: var(--border-strong);
      color: var(--fg);
      box-shadow: 0 3px 10px var(--shadow);
    }
    .tab.active::before { opacity: 1; }

    .content {
      padding: 15px 18px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .section-title {
      margin: 4px 0 2px;
      font: 800 11.5px/1.2 inherit;
      text-transform: uppercase;
      letter-spacing: .9px;
      color: var(--primary);
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .section-title::before {
      content: "";
      width: 10px;
      height: 10px;
      background: var(--primary);
      transform: skewX(-18deg);
      border-radius: 1.5px;
      display: inline-block;
    }

    .card {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      padding: 11px 14px;
      border-radius: 10px;
      border: 1.5px solid var(--card-border);
      background: var(--card);
      transition: background .12s ease, border-color .12s ease;
    }
    .card.col { flex-direction: column; align-items: stretch; gap: 8px; }
    .card:hover { border-color: var(--border-strong); background: var(--card-strong); }
    .meta { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
    .title { font: 700 13px/1.25 inherit; color: var(--fg); }
    .desc { font: 400 11.5px/1.45 inherit; color: var(--muted); }

    /* Công tắc gạt gọn kiểu Schale OS */
    .switch { position: relative; flex: 0 0 auto; width: 44px; height: 24px; cursor: pointer; }
    .switch input { opacity: 0; width: 0; height: 0; position: absolute; }
    .slider {
      position: absolute;
      inset: 0;
      border-radius: 6px;
      border: 1.5px solid var(--border);
      background: var(--sidebar);
      transition: background .15s ease, border-color .15s ease;
    }
    .slider::before {
      content: "";
      position: absolute;
      width: 16px;
      height: 16px;
      left: 3px;
      top: 2.5px;
      border-radius: 4px;
      background: var(--muted);
      transition: transform .15s cubic-bezier(.3, 1.2, .5, 1), background .15s ease;
    }
    .switch input:checked + .slider { background: var(--glow); border-color: var(--primary); }
    .switch input:checked + .slider::before { transform: translateX(20px); background: var(--primary); }

    /* Input, Select, Textarea, Button */
    select, textarea {
      padding: 7px 10px;
      border-radius: 8px;
      border: 1.5px solid var(--border);
      background: var(--input-bg);
      color: var(--fg);
      font: 500 12.5px/1.35 inherit;
      outline: none;
    }
    select:focus, textarea:focus { border-color: var(--primary); }
    textarea { width: 100%; min-height: 76px; resize: vertical; font-family: ui-monospace, Consolas, monospace; font-size: 12px; }
    input[type="range"] { accent-color: var(--primary); width: 140px; }

    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 7px 13px;
      border-radius: 7px;
      border: 1.5px solid var(--primary);
      background: var(--primary);
      color: var(--primary-fg);
      font: 700 12px/1.2 inherit;
      cursor: pointer;
      transition: opacity .12s ease, transform .1s ease;
    }
    .btn:hover { opacity: 0.9; transform: translateY(-1px); }
    .btn:active { transform: translateY(0); }
    .btn.alt { border-color: var(--sonic); background: transparent; color: var(--sonic); }
    .btn.alt:hover { background: var(--sonic); color: var(--primary-fg); opacity: 1; }
    .btn.ghost { border-color: var(--border); background: var(--card-strong); color: var(--fg); }
    .btn.ghost:hover { border-color: var(--primary); opacity: 1; }

    .row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .stat-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
    .stat-box {
      padding: 10px 10px;
      border-radius: 9px;
      border: 1.5px solid var(--card-border);
      border-top-width: 3px;
      background: var(--card);
      text-align: center;
    }
    .stat-box.t-explosive { border-top-color: var(--explosive); }
    .stat-box.t-piercing { border-top-color: var(--piercing); }
    .stat-box.t-mystic { border-top-color: var(--mystic); }
    .stat-box.t-sonic { border-top-color: var(--sonic); }
    .stat-box.t-success { border-top-color: var(--success); }
    .stat-num { font: 800 19px/1.1 inherit; color: var(--fg); }
    .stat-lbl { font: 600 11px/1.3 inherit; color: var(--muted); margin-top: 2px; }

    .ftr {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
      padding: 10px 26px;
      border-top: 1.5px solid var(--border);
      background: var(--sidebar);
      font: 600 11.5px/1.2 inherit;
      color: var(--muted);
    }
    .ftr-right { display: inline-flex; align-items: center; gap: 10px; }

    @keyframes popIn { from { opacity: 0; transform: scale(.96) translateY(8px); } to { opacity: 1; transform: scale(1) translateY(0); } }
    @media (prefers-reduced-motion: reduce) {
      .panel, * { animation: none !important; transition: none !important; }
    }
    @media (max-width: 680px) {
      .hdr { flex-wrap: wrap; }
      .body { grid-template-columns: 1fr; grid-template-rows: auto 1fr; }
      .nav { flex-direction: row; border-right: 0; border-bottom: 1.5px solid var(--border); overflow-x: auto; overflow-y: hidden; }
      .nav-label { display: none; }
      .tab { width: auto; flex: 0 0 auto; }
      .search { width: 120px; }
      .corner-decor { display: none; }
    }
  `;

  const TABS = [
    { id: 'feed', icon: '◈', label: 'Bảng tin' },
    { id: 'video', icon: '▸', label: 'Video & Âm' },
    { id: 'privacy', icon: '◇', label: 'Riêng tư' },
    { id: 'appearance', icon: '◐', label: 'Giao diện' },
    { id: 'system', icon: '≡', label: 'Thống kê' }
  ];

  const NAV_BTN_CSS = `
    :host { all: initial; display: flex; align-items: center; height: 56px; }
    .nav-btn {
      position: relative;
      width: 40px;
      height: 40px;
      padding: 0;
      border: 0;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: var(--secondary-button-background, rgba(255, 255, 255, 0.1));
      color: var(--primary-icon, #e2e5e9);
      cursor: pointer;
      transition: background .12s ease, box-shadow .12s ease, transform .1s ease;
    }
    .nav-btn:hover {
      background: var(--hover-overlay, rgba(255, 255, 255, 0.16));
      box-shadow: 0 0 0 1.5px rgba(255, 113, 128, 0.7);
    }
    .nav-btn:active { transform: scale(0.95); }
    .nav-btn:focus-visible { outline: 2px solid #53d4f5; outline-offset: 2px; }
    .nav-badge {
      box-sizing: border-box;
      position: absolute;
      top: -3px;
      right: -3px;
      min-width: 17px;
      height: 17px;
      padding: 0 4px;
      border-radius: 999px;
      background: #ff7180;
      color: #ffffff;
      border: 1.5px solid var(--nav-bar-background, #18191a);
      font: 800 10px/14px "Segoe UI", system-ui, sans-serif;
      text-align: center;
      text-shadow: 0 1px 1px rgba(120, 20, 38, 0.35);
      pointer-events: none;
    }
  `;

  const LEFT_TOGGLE_CSS = `
    :host { all: initial; display: block; }
    .left-toggle-btn {
      width: 40px;
      height: 40px;
      padding: 0;
      border: 0;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: transparent;
      color: var(--primary-icon, #e2e5e9);
      cursor: pointer;
      transition: background .12s ease, transform .1s ease;
    }
    .left-toggle-btn:hover { background: var(--hover-overlay, rgba(255, 255, 255, 0.12)); }
    .left-toggle-btn:active { transform: scale(0.94); }
    .left-toggle-btn:focus-visible { outline: 2px solid #53d4f5; outline-offset: 2px; }
  `;

  let uiHost = null;
  let navSlot = null;
  let leftToggleSlot = null;
  let leftToggleBtn = null;
  let shadow = null;
  let backdrop = null;
  let contentBox = null;
  let navBox = null;
  let fabBadge = null;
  let toastBox = null;
  let toastTimer = 0;
  let activeTab = 'feed';
  let searchQuery = '';

  function findTopNavContainer() {
    const messengerBtn = document.querySelector('[role="banner"] [role="button"][aria-label*="Messenger" i]');
    const byMessenger = messengerBtn?.closest?.('[role="navigation"]');
    if (byMessenger) return byMessenger;
    return document.querySelector('[role="banner"] [role="navigation"][aria-label*="Cài đặt và kiểm soát" i], [role="banner"] [role="navigation"][aria-label*="Account Controls" i]') || null;
  }

  function mountNavButton() {
    const nav = findTopNavContainer();
    if (!nav) return;
    if (navSlot?.isConnected && navSlot.parentElement === nav) return;
    if (!navSlot) {
      navSlot = document.createElement('div');
      navSlot.id = 'pan-fb-adv-nav-slot';
      navSlot.style.cssText = 'display:flex;align-items:center;height:56px;margin-right:8px;flex:0 0 auto;';
      const navShadow = navSlot.attachShadow({ mode: 'open' });
      fabBadge = el('span', { class: 'nav-badge', style: 'display:none', text: '0' });
      const navBtn = el('button', {
        type: 'button',
        class: 'nav-btn',
        title: 'Facebook Advanced',
        'aria-label': 'Mở cài đặt Facebook Advanced',
        onclick: (ev) => {
          ev.stopPropagation();
          if (backdrop?.classList.contains('open')) closePanel();
          else openPanel();
        }
      }, haloSvg(26), fabBadge);
      navShadow.append(el('style', { text: NAV_BTN_CSS }), navBtn);
    }
    nav.prepend(navSlot);
    updateBadge();
  }

  function hamburgerSvg() {
    const svg = svgEl('svg', { viewBox: '0 0 24 24', width: 22, height: 22, fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'aria-hidden': 'true' });
    svg.append(
      svgEl('line', { x1: 4, y1: 7, x2: 20, y2: 7 }),
      svgEl('line', { x1: 4, y1: 12, x2: 20, y2: 12 }),
      svgEl('line', { x1: 4, y1: 17, x2: 20, y2: 17 })
    );
    return svg;
  }

  function findLeftSidebar() {
    return document.querySelector('[role="navigation"][aria-label="Lối tắt" i], [role="navigation"][aria-label="Shortcuts" i]');
  }

  function clearLeftSidebarUi() {
    document.querySelectorAll('[data-pan-header-shifted]').forEach((n) => n.removeAttribute('data-pan-header-shifted'));
    document.querySelectorAll('[data-pan-left-collapsed]').forEach((n) => n.removeAttribute('data-pan-left-collapsed'));
    document.querySelectorAll('[data-pan-left-sidebar]').forEach((n) => n.removeAttribute('data-pan-left-sidebar'));
    document.querySelectorAll('[data-pan-left-title]').forEach((n) => {
      n.removeAttribute('title');
      n.removeAttribute('data-pan-left-title');
    });
    if (leftToggleSlot) leftToggleSlot.style.display = 'none';
  }

  function syncLeftSidebar() {
    const leftNav = settings.collapsibleLeftSidebar ? findLeftSidebar() : null;
    if (!leftNav) {
      clearLeftSidebarUi();
      return;
    }

    const logoWrap = document.querySelector('[role="banner"] a[aria-label="Facebook"]')?.closest?.('[role="banner"] > div');
    const searchWrap = document.querySelector('[role="banner"] input[role="combobox"]')?.closest?.('[role="banner"] > div');
    if (!logoWrap || !searchWrap) {
      clearLeftSidebarUi();
      return;
    }

    for (const old of document.querySelectorAll('[data-pan-header-shifted]')) {
      if (old !== logoWrap && old !== searchWrap) old.removeAttribute('data-pan-header-shifted');
    }
    logoWrap.setAttribute('data-pan-header-shifted', '');
    searchWrap.setAttribute('data-pan-header-shifted', '');

    if (!leftToggleSlot) {
      leftToggleSlot = document.createElement('div');
      leftToggleSlot.id = 'pan-fb-adv-left-toggle';
      leftToggleSlot.style.cssText = 'position:fixed;top:8px;left:16px;width:40px;height:40px;z-index:3;display:flex;align-items:center;justify-content:center;';
      const tShadow = leftToggleSlot.attachShadow({ mode: 'open' });
      leftToggleBtn = el('button', {
        type: 'button',
        class: 'left-toggle-btn',
        onclick: (ev) => {
          ev.stopPropagation();
          saveSettings({ leftSidebarCollapsed: !settings.leftSidebarCollapsed });
          syncLeftSidebar();
        }
      }, hamburgerSvg());
      tShadow.append(el('style', { text: LEFT_TOGGLE_CSS }), leftToggleBtn);
    }
    if (!leftToggleSlot.isConnected) document.body?.append(leftToggleSlot);
    leftToggleSlot.style.display = 'flex';

    const collapsed = Boolean(settings.leftSidebarCollapsed);
    leftNav.setAttribute('data-pan-left-sidebar', '');
    if (collapsed) leftNav.setAttribute('data-pan-left-collapsed', '');
    else leftNav.removeAttribute('data-pan-left-collapsed');

    if (leftToggleBtn) {
      const label = collapsed ? 'Mở rộng thanh bên trái' : 'Thu gọn thanh bên trái';
      leftToggleBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
      leftToggleBtn.setAttribute('aria-label', label);
      leftToggleBtn.setAttribute('title', label);
    }

    // Thêm tooltip tên mục khi thu gọn chỉ còn icon
    for (const item of leftNav.querySelectorAll('a[role="link"], [role="button"]')) {
      if (item.closest('footer, [role="contentinfo"]')) continue;
      if (collapsed) {
        if (!item.getAttribute('title')) {
          const text = (item.textContent || '').replace(/\s+/g, ' ').trim();
          if (text) {
            item.setAttribute('title', text);
            item.setAttribute('data-pan-left-title', '');
          }
        }
      } else if (item.hasAttribute('data-pan-left-title')) {
        item.removeAttribute('title');
        item.removeAttribute('data-pan-left-title');
      }
    }
  }

  function showToast(msg, ms = 2200) {
    if (!toastBox) return;
    toastBox.textContent = msg;
    toastBox.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastBox?.classList.remove('show'), ms);
  }

  function updateBadge() {
    if (!fabBadge) return;
    const n = totalHidden();
    fabBadge.textContent = String(n);
    fabBadge.style.display = n > 0 ? 'inline-block' : 'none';
  }

  function toggleCard(key, title, desc, onChange) {
    const id = `pan-fb-adv-${key}`;
    const input = el('input', {
      id,
      name: id,
      type: 'checkbox',
      'aria-label': title,
      checked: settings[key],
      onchange: () => {
        saveSettings({ [key]: input.checked });
        onChange?.(input.checked);
      }
    });
    return el('div', { class: 'card', dataset: { search: `${title} ${desc}`.toLowerCase() } },
      el('div', { class: 'meta' },
        el('div', { class: 'title', text: title }),
        el('div', { class: 'desc', text: desc })
      ),
      el('label', { class: 'switch' }, input, el('span', { class: 'slider' }))
    );
  }

  function selectCard(key, title, desc, choices) {
    const id = `pan-fb-adv-${key}`;
    const sel = el('select', {
      id,
      name: id,
      'aria-label': title,
      onchange: () => saveSettings({ [key]: sel.value })
    }, choices.map((c) => el('option', { value: c.value, selected: settings[key] === c.value, text: c.label })));
    return el('div', { class: 'card', dataset: { search: `${title} ${desc}`.toLowerCase() } },
      el('div', { class: 'meta' },
        el('div', { class: 'title', text: title }),
        el('div', { class: 'desc', text: desc })
      ),
      sel
    );
  }

  function rangeCard(key, title, desc, min, max, step, fmt) {
    const id = `pan-fb-adv-${key}`;
    const readout = el('span', { text: fmt(settings[key]), style: 'min-width:44px;text-align:right;font-weight:800;color:var(--piercing)' });
    const slider = el('input', {
      id,
      name: id,
      'aria-label': title,
      type: 'range', min: String(min), max: String(max), step: String(step), value: String(settings[key]),
      oninput: () => {
        const val = Number(slider.value);
        readout.textContent = fmt(val);
        saveSettings({ [key]: val });
      }
    });
    return el('div', { class: 'card', dataset: { search: `${title} ${desc}`.toLowerCase() } },
      el('div', { class: 'meta' },
        el('div', { class: 'title', text: title }),
        el('div', { class: 'desc', text: desc })
      ),
      el('div', { class: 'row' }, slider, readout)
    );
  }

  function buildTabNodes(tabId) {
    if (tabId === 'feed') {
      return [
        el('div', { class: 'section-title', text: 'Dọn rác Bảng tin' }),
        toggleCard('hideSponsored', 'Ẩn bài viết Được tài trợ', 'Phát hiện và ẩn quảng cáo theo nhãn song ngữ Việt/Anh.', () => resetHiddenPosts()),
        toggleCard('hideSuggested', 'Ẩn bài viết Gợi ý cho bạn', 'Ẩn các bài Facebook tự chèn từ trang/nhóm chưa theo dõi.', () => resetHiddenPosts()),
        toggleCard('hidePymk', 'Ẩn Những người bạn có thể biết', 'Loại bỏ khung gợi ý kết bạn giữa Bảng tin.', () => resetHiddenPosts()),
        toggleCard('hideReelsRow', 'Ẩn hàng Reels trên Bảng tin', 'Giấu các dải Reels xen giữa bài viết.', () => resetHiddenPosts()),
        toggleCard('hideStories', 'Ẩn thanh Tin (Stories)', 'Ẩn hàng Tin ở đầu Trang chủ.'),
        toggleCard('hideAiPosts', 'Ẩn bài viết gắn nhãn AI', 'Ẩn bài có nhãn "Được tạo bằng AI" / "AI info".', () => resetHiddenPosts()),
        toggleCard('autoExpandPosts', 'Tự động mở "Xem thêm" bài viết dài', 'Tự bấm mở rộng nội dung bài khi cuộn tới.'),
        el('div', { class: 'section-title', text: 'Lọc tùy chỉnh & Độ rộng' }),
        el('div', { class: 'card col', dataset: { search: 'từ khóa regex chặn bài viết' } },
          el('div', { class: 'meta' },
            el('div', { class: 'title', text: 'Ẩn theo từ khóa / regex (mỗi dòng 1 mục)' }),
            el('div', { class: 'desc', text: 'Dòng bắt đầu bằng # là ghi chú. Hỗ trợ regex dạng re:/pattern/i.' })
          ),
          el('textarea', {
            id: 'pan-fb-adv-keywords',
            name: 'pan-fb-adv-keywords',
            'aria-label': 'Danh sách từ khóa hoặc regex cần ẩn',
            placeholder: 'ví dụ:\nbán đất\nre:/tuyển ctv|việc nhẹ/i',
            value: settings.keywords,
            onchange: (ev) => { saveSettings({ keywords: ev.target.value }); resetHiddenPosts(); }
          })
        ),
        toggleCard('widerFeed', 'Mở rộng Bảng tin Trang chủ', 'Cho phép cột bài viết rộng hơn trên màn hình lớn.'),
        selectCard('feedWidth', 'Chiều rộng Bảng tin', 'Áp dụng khi bật "Mở rộng Bảng tin Trang chủ".', [
          { value: '800', label: '800 px' },
          { value: '900', label: '900 px' },
          { value: '1000', label: '1000 px' },
          { value: '1200', label: '1200 px' },
          { value: '1400', label: '1400 px' },
          { value: 'full', label: 'Toàn màn hình' }
        ])
      ];
    }

    if (tabId === 'video') {
      return [
        el('div', { class: 'section-title', text: 'Âm thanh (MediaSourceHandle Ready)' }),
        toggleCard('volumeBoost', 'Khuếch đại âm lượng vượt 100%', 'Dùng Web Audio + limiter chống méo, hỗ trợ srcObject/MediaSourceHandle.', (on) => {
          if (on) {
            const c = ensureAudioContext();
            if (c && c.state !== 'running') c.resume().catch(() => {});
          }
          updateGainValue();
          scanVideos();
        }),
        rangeCard('volumeGain', 'Hệ số khuếch đại', 'Độ lớn trước limiter (khuyến nghị 1.5x – 2.5x).', 1, 4, 0.1, (v) => `${v.toFixed(1)}x`),
        el('div', { class: 'section-title', text: 'Điều khiển phát video' }),
        toggleCard('keepSpeed', 'Cố định tốc độ phát video', 'Áp dụng mức tốc độ dưới đây cho mọi video trên trang.', () => scanVideos()),
        rangeCard('playbackSpeed', 'Tốc độ phát', 'Chỉnh từ 0.5x đến 3.0x.', 0.5, 3, 0.25, (v) => `${v.toFixed(2).replace(/\.00$/, '.0')}x`),
        toggleCard('holdReel2x', 'Giữ chuột trên Reels để tua 2x', 'Nhấn giữ >300ms ở vùng trống trên Reels để tăng tốc.'),
        toggleCard('enablePiP', 'Bật PiP bằng phím Q', 'Nhấn Q để bật/tắt cửa sổ nổi và chặn tự tạm dừng khi cuộn đi.'),
        toggleCard('pauseOffscreen', 'Tự dừng video khi cuộn qua', 'Tạm dừng video khi khuất hẳn khỏi màn hình.'),
        toggleCard('keepControls', 'Luôn hiện thanh điều khiển video', 'Ngăn thanh tua mờ đi khi rời chuột.'),
        toggleCard('frameStepKeys', 'Tua từng khung hình bằng phím , và .', 'Khi video đang tạm dừng, nhấn , (lùi) hoặc . (tiến) ~1/30 giây.')
      ];
    }

    if (tabId === 'privacy') {
      return [
        el('div', { class: 'section-title', text: 'Bình luận' }),
        toggleCard('allComments', 'Tự chọn "Tất cả bình luận"', 'Tự chuyển từ "Phù hợp nhất" / "Bình luận hàng đầu" (chỉ có trên bài Facebook hiện nút sắp xếp).', () => runAllComments()),
        toggleCard('autoExpandReplies', 'Tự mở phản hồi thu gọn', 'Tự bấm "Xem X phản hồi", "Xem tất cả X phản hồi", "... đã trả lời · X phản hồi".'),
        el('div', { class: 'section-title', text: 'Liên kết & Bảo mật' }),
        toggleCard('cleanLinks', 'Làm sạch liên kết theo dõi', 'Xóa fbclid, utm_*, __cft__, __tn__... khi click liên kết.'),
        toggleCard('directLinks', 'Mở thẳng liên kết ngoài', 'Bỏ qua trang trung gian l.facebook.com/l.php.'),
        toggleCard('screenshotMode', 'Chế độ chụp màn hình', 'Làm mờ tên, ảnh đại diện và tên nhóm để chia sẻ an toàn.'),
        toggleCard('blockStorySeen', 'Chặn "Đã xem" Story', 'Chặn gửi trạng thái đã xem Story Facebook qua fetch/XHR/sendBeacon (mặc định tắt; nên tải lại trang sau khi bật).', (on) => {
          if (on) {
            installStorySeenBlocker();
            showToast('Đã bật chặn "Đã xem" Story (nên tải lại trang nếu vừa mở Story).');
          }
        })
      ];
    }

    if (tabId === 'appearance') {
      return [
        el('div', { class: 'section-title', text: 'Phong cách & Hiển thị' }),
        toggleCard('amoledDark', 'Chủ đề đen AMOLED', 'Đổi nền xám tối của Facebook dark mode sang đen tuyền #000.'),
        toggleCard('hideActiveDots', 'Ẩn chấm xanh hoạt động', 'Ẩn trạng thái online trên avatar bạn bè.'),
        toggleCard('hideTabBadges', 'Ẩn chấm số đỏ trên tab', 'Giảm gây xao nhãng trên thanh điều hướng.'),
        toggleCard('noTransitions', 'Tắt hiệu ứng chuyển cảnh', 'Menu và hộp thoại mở tức thì, nhẹ máy hơn.'),
        toggleCard('hideMetaPromos', 'Ẩn lối tắt Meta AI / quảng cáo', 'Ẩn liên kết meta.ai, ad_center, business trên thanh bên.'),
        toggleCard('collapsibleLeftSidebar', 'Thu gọn thanh trái', 'Thêm nút ≡ cạnh logo Facebook để thu/mở thanh bên trái thành dải icon.', () => syncLeftSidebar()),
        toggleCard('hideRightSidebar', 'Ẩn thanh bên phải', 'Ẩn cột bên phải (#right_rail_container) ở Trang chủ và bài viết đang mở, không ẩn khung bình luận Reels/Ảnh.'),
        el('div', { class: 'card col', dataset: { search: 'css tùy chỉnh style' } },
          el('div', { class: 'meta' },
            el('div', { class: 'title', text: 'CSS tùy chỉnh' }),
            el('div', { class: 'desc', text: 'Áp dụng trực tiếp lên Facebook sau mọi quy tắc có sẵn.' })
          ),
          el('textarea', {
            id: 'pan-fb-adv-custom-css',
            name: 'pan-fb-adv-custom-css',
            'aria-label': 'CSS tùy chỉnh',
            placeholder: '/* Ví dụ: bo góc mềm hơn */\n[aria-posinset] { border-radius: 14px; }',
            value: settings.customCss,
            onchange: (ev) => saveSettings({ customCss: ev.target.value })
          })
        )
      ];
    }

    // system tab
    const fileInput = el('input', {
      type: 'file', accept: 'application/json,.json', style: 'display:none',
      onchange: async () => {
        const f = fileInput.files?.[0];
        if (!f) return;
        try {
          const parsed = JSON.parse(await f.text());
          const data = parsed?.settings ?? parsed;
          saveSettings(data);
          renderTab();
          resetHiddenPosts();
          showToast('Đã nhập cấu hình thành công!');
        } catch {
          showToast('Tệp cấu hình không hợp lệ.');
        }
        fileInput.value = '';
      }
    });

    return [
      el('div', { class: 'section-title', text: 'Thống kê phiên hiện tại' }),
      el('div', { class: 'stat-grid' },
        el('div', { class: 'stat-box t-explosive', dataset: { stat: 'sponsored' } }, el('div', { class: 'stat-num', text: String(stats.sponsored) }), el('div', { class: 'stat-lbl', text: 'Quảng cáo' })),
        el('div', { class: 'stat-box t-piercing', dataset: { stat: 'suggested' } }, el('div', { class: 'stat-num', text: String(stats.suggested) }), el('div', { class: 'stat-lbl', text: 'Gợi ý' })),
        el('div', { class: 'stat-box t-mystic', dataset: { stat: 'pymk' } }, el('div', { class: 'stat-num', text: String(stats.pymk) }), el('div', { class: 'stat-lbl', text: 'Gợi ý kết bạn' })),
        el('div', { class: 'stat-box t-mystic', dataset: { stat: 'reels' } }, el('div', { class: 'stat-num', text: String(stats.reels) }), el('div', { class: 'stat-lbl', text: 'Dải Reels' })),
        el('div', { class: 'stat-box t-sonic', dataset: { stat: 'ai' } }, el('div', { class: 'stat-num', text: String(stats.ai) }), el('div', { class: 'stat-lbl', text: 'Bài AI' })),
        el('div', { class: 'stat-box t-success', dataset: { stat: 'keyword' } }, el('div', { class: 'stat-num', text: String(stats.keyword) }), el('div', { class: 'stat-lbl', text: 'Từ khóa' }))
      ),
      el('div', { class: 'section-title', text: 'Sao lưu & Khôi phục' }),
      el('div', { class: 'card col' },
        el('div', { class: 'desc', text: 'Phím tắt mở nhanh: Alt + Shift + A hoặc giữ logo Facebook 0.5 giây.' }),
        el('div', { class: 'row' },
          el('button', {
            type: 'button', class: 'btn', text: 'Xuất cấu hình (.json)',
            onclick: () => {
              const blob = new Blob([JSON.stringify({ app: 'Facebook Advanced', author: 'Pan', version: '1.3.2', settings }, null, 2)], { type: 'application/json' });
              const a = el('a', { href: URL.createObjectURL(blob), download: `facebook-advanced-pan-${new Date().toISOString().slice(0, 10)}.json` });
              a.click();
              setTimeout(() => URL.revokeObjectURL(a.href), 1500);
              showToast('Đã tải tệp cấu hình!');
            }
          }),
          el('button', { type: 'button', class: 'btn alt', text: 'Nhập cấu hình', onclick: () => fileInput.click() }),
          el('button', {
            type: 'button', class: 'btn ghost', text: 'Quét lại bảng tin',
            onclick: () => { resetHiddenPosts(); showToast('Đã quét lại bảng tin.'); }
          }),
          el('button', {
            type: 'button', class: 'btn ghost', text: 'Đặt lại mặc định',
            onclick: () => {
              saveSettings({ ...DEFAULT_SETTINGS });
              resetHiddenPosts();
              renderTab();
              showToast('Đã đặt lại cài đặt mặc định.');
            }
          }),
          fileInput
        )
      ),
      toggleCard('debug', 'Bật log debug trong Console', 'In thông tin chi tiết với tiền tố [FB-Adv].')
    ];
  }

  function updateStatsView() {
    if (!shadow) return;
    for (const [k, val] of Object.entries(stats)) {
      const node = shadow.querySelector(`.stat-box[data-stat="${k}"] .stat-num`);
      if (node) node.textContent = String(val);
    }
  }

  function renderTab() {
    if (!contentBox || !navBox) return;
    for (const btn of navBox.querySelectorAll('.tab')) {
      const isAct = btn.dataset.tab === activeTab;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-current', isAct ? 'page' : 'false');
    }
    contentBox.replaceChildren();
    const q = searchQuery.trim().toLowerCase();
    const nodes = q ? TABS.flatMap((t) => buildTabNodes(t.id)) : buildTabNodes(activeTab);
    for (const n of nodes) {
      if (q) {
        if (!n.classList?.contains('card')) continue;
        const hay = `${n.dataset.search || ''} ${n.textContent || ''}`.toLowerCase();
        if (!hay.includes(q)) continue;
      }
      contentBox.append(n);
    }
    if (q && !contentBox.children.length) {
      contentBox.append(el('div', { class: 'desc', text: `Không tìm thấy mục nào khớp "${searchQuery.trim()}".` }));
    }
  }

  function openPanel(tabId) {
    if (!uiHost?.isConnected) mountUi();
    if (tabId) activeTab = tabId;
    renderTab();
    backdrop.classList.add('open');
  }

  function closePanel() {
    backdrop?.classList.remove('open');
  }

  function mountUi() {
    if (!uiHost?.isConnected) {
      uiHost = document.createElement('div');
      uiHost.id = 'pan-fb-advanced-ui';
      shadow = uiHost.attachShadow({ mode: 'open' });

      const style = el('style', { text: UI_CSS });
      toastBox = el('div', { class: 'toast', role: 'status' });

      const searchInput = el('input', {
        id: 'pan-fb-adv-search',
        name: 'pan-fb-adv-search',
        class: 'search',
        type: 'search',
        placeholder: 'Tìm cài đặt...',
        'aria-label': 'Tìm cài đặt',
        oninput: () => { searchQuery = searchInput.value; renderTab(); }
      });

      navBox = el('nav', { class: 'nav', 'aria-label': 'Menu cài đặt' },
        el('div', { class: 'nav-label', text: 'MENU' }),
        TABS.map((t) => el('button', {
          type: 'button',
          class: `tab${t.id === activeTab ? ' active' : ''}`,
          dataset: { tab: t.id },
          onclick: () => {
            activeTab = t.id;
            searchQuery = '';
            searchInput.value = '';
            renderTab();
          }
        }, el('span', null, t.icon, ' ', t.label)))
      );

      contentBox = el('div', { class: 'content' });

      const panel = el('div', { class: 'panel', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'pan-fb-adv-title', onclick: (e) => e.stopPropagation() },
        el('div', { class: 'corner tl' }),
        el('div', { class: 'corner tr' }),
        el('div', { class: 'corner bl' }),
        el('div', { class: 'corner br' }),
        el('div', { class: 'hdr' },
          cornerDecorSvg(),
          el('div', { class: 'halo-badge' }, haloSvg(28)),
          el('div', { class: 'brand' },
            el('div', { class: 'brand-row' },
              el('h1', { id: 'pan-fb-adv-title', text: 'Facebook Advanced' }),
              el('span', { class: 'os-tag', text: 'v1.3.2' })
            ),
            el('div', { class: 'subtitle', text: 'https://github.com/Sang-gg/web-script' })
          ),
          el('div', { class: 'hdr-right' },
            searchInput,
            el('button', { type: 'button', class: 'icon-btn', title: 'Đóng (Esc)', 'aria-label': 'Đóng cài đặt', text: '×', onclick: closePanel })
          )
        ),
        el('div', { class: 'body' }, navBox, contentBox),
        el('div', { class: 'ftr' },
          el('span', { text: 'Alt+Shift+A: mở bảng · Q: PiP · Giữ logo FB: mở nhanh' }),
          el('span', { class: 'ftr-right' }, combatTypesSvg(76), el('span', { text: 'Made by Pan' }))
        )
      );

      backdrop = el('div', { class: 'backdrop', onclick: closePanel }, panel);
      // Đặt toastBox sau backdrop để thông báo luôn nổi trên modal.
      shadow.append(style, backdrop, toastBox);
      document.body.append(uiHost);
    }
    mountNavButton();
    syncLeftSidebar();
  }

  // =========================================================================
  // 9. PHÍM TẮT, GIỮ LOGO FACEBOOK, OBSERVER & DỌN DẸP
  // =========================================================================
  window.addEventListener('keydown', (ev) => {
    // Esc đóng bảng cài đặt
    if (ev.key === 'Escape' && backdrop?.classList.contains('open')) {
      ev.preventDefault();
      closePanel();
      return;
    }
    // Alt+Shift+A mở/đóng bảng cài đặt
    if (ev.altKey && ev.shiftKey && ev.key?.toLowerCase() === 'a') {
      ev.preventDefault();
      if (backdrop?.classList.contains('open')) closePanel();
      else openPanel();
      return;
    }
    const target = ev.composedPath?.()[0] ?? document.activeElement;
    if (backdrop?.classList.contains('open') || isEditable(target) || ev.ctrlKey || ev.altKey || ev.metaKey || ev.isComposing) return;

    // Q: Picture-in-Picture
    if (settings.enablePiP && ev.key?.toLowerCase() === 'q') {
      ev.preventDefault();
      ev.stopPropagation();
      if (!ev.repeat) togglePiP();
      return;
    }
    // , và . : tua từng khung hình khi video tạm dừng
    if (settings.frameStepKeys && (ev.key === ',' || ev.key === '.')) {
      const v = findActiveVideo();
      if (v && v.paused) {
        ev.preventDefault();
        v.currentTime = Math.max(0, v.currentTime + (ev.key === '.' ? 1 / 30 : -1 / 30));
      }
    }
  }, { capture: true });

  // Nhấn giữ logo Facebook 500ms để mở cài đặt
  let logoTimer = 0;
  let logoStart = null;
  document.addEventListener('pointerdown', (ev) => {
    const logo = ev.target?.closest?.('[role="banner"] a[aria-label="Facebook"]');
    if (!logo || ev.button !== 0) return;
    logoStart = { x: ev.clientX, y: ev.clientY };
    clearTimeout(logoTimer);
    logoTimer = setTimeout(() => { logoStart = null; openPanel(); }, 500);
  }, true);
  const cancelLogo = () => { clearTimeout(logoTimer); logoStart = null; };
  document.addEventListener('pointerup', cancelLogo, true);
  document.addEventListener('pointercancel', cancelLogo, true);
  document.addEventListener('pointermove', (ev) => {
    if (!logoStart) return;
    if (Math.hypot(ev.clientX - logoStart.x, ev.clientY - logoStart.y) > 10) cancelLogo();
  }, true);

  let scanTimer = 0;
  let lastHref = location.href;
  function scheduleScan() {
    if (scanTimer || document.hidden) return;
    scanTimer = setTimeout(() => {
      scanTimer = 0;
      if (location.href !== lastHref) {
        lastHref = location.href;
        applyPageCss();
      }
      if (!navSlot?.isConnected) mountNavButton();
      syncLeftSidebar();
      scanFeed();
      scanVideos();
      if (settings.allComments) runAllComments();
    }, 300);
  }

  listeners.add(() => {
    applyPageCss();
    syncLeftSidebar();
    if (settings.blockStorySeen) installStorySeenBlocker();
    updateGainValue();
    scheduleScan();
  });

  const observer = new MutationObserver((records) => {
    if (records.some((r) => r.addedNodes.length)) scheduleScan();
  });

  onDomReady(() => {
    applyPageCss();
    mountUi();
    observer.observe(document.body || document.documentElement, { childList: true, subtree: true });
    scheduleScan();
    if (typeof GM_registerMenuCommand === 'function') {
      GM_registerMenuCommand('Facebook Advanced', () => openPanel());
    }
  });

  let videoTimer = 0;
  const scheduleVideos = () => {
    if (videoTimer) return;
    videoTimer = setTimeout(() => { videoTimer = 0; scanVideos(); }, 150);
  };
  for (const type of ['loadedmetadata', 'play', 'playing', 'volumechange']) {
    window.addEventListener(type, scheduleVideos, { capture: true, passive: true });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearHold();
    else scheduleScan();
  });

  window.addEventListener('pagehide', (ev) => {
    clearHold();
    cancelLogo();
    if (ev.persisted) {
      audioCtx?.suspend?.().catch(() => {});
      return;
    }
    observer.disconnect();
    clearTimeout(scanTimer);
    clearTimeout(videoTimer);
    clearTimeout(toastTimer);
    audioCtx?.close?.().catch(() => {});
  });

  log('Facebook Advanced v1.3.2 đã khởi động.');
})();
