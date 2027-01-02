// ==UserScript==
// @name         Facebook Advanced
// @namespace    https://github.com/Sang-gg
// @version      1.3.6
// @description     Chặn quảng cáo/gợi ý/AI rác, khuếch đại âm lượng, PiP, mở rộng bình luận, làm sạch liên kết,...
// @description:en  Block ads/suggested/AI posts, boost volume, PiP, auto-expand comments, clean links, and more.
// @author       Pan
// @match        https://www.facebook.com/*
// @match        https://web.facebook.com/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=facebook.com
// @run-at       document-start
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        GM_openInTab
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

  const VERSION = '1.3.6';

  const FB_CIRCLE_PATH = 'M20.181 35.87C29.094 34.791 36 27.202 36 18c0-9.941-8.059-18-18-18S0 8.059 0 18c0 8.442 5.811 15.526 13.652 17.471L14 34h5.5l.681 1.87Z';
  const FB_F_PATH = 'M13.651 35.471v-11.97H9.936V18h3.715v-2.37c0-6.127 2.772-8.964 8.784-8.964 1.138 0 3.103.223 3.91.446v4.983c-.425-.043-1.167-.065-2.081-.065-2.952 0-4.09 1.116-4.09 4.025V18h5.883l-1.008 5.5h-4.867v12.37a18.183 18.183 0 0 1-6.53-.399Z';

  function fbSvgUri(defs, art, fAttrs = 'fill="#fff"') {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36">`
      + `<defs><clipPath id="c"><path d="${FB_CIRCLE_PATH}"/></clipPath>${defs}</defs>`
      + `<g clip-path="url(#c)">${art}<path ${fAttrs} d="${FB_F_PATH}"/></g></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  const FB_LOGOS = [
    {
      id: 'purple-hearts',
      vi: 'Trái tim tím',
      en: 'Purple Hearts',
      src: fbSvgUri(
        '<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9B2CFF"/><stop offset=".55" stop-color="#5B0599"/><stop offset="1" stop-color="#B0158F"/></linearGradient>'
        + '<linearGradient id="ht" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFD9FA"/><stop offset=".45" stop-color="#C08EFF"/><stop offset="1" stop-color="#3A8EFF"/></linearGradient>',
        '<rect width="36" height="36" fill="url(#bg)"/>'
        + '<path fill="url(#ht)" stroke="#fff" stroke-opacity=".65" stroke-width=".4" transform="translate(1.5 2.5) rotate(-22 6 6) scale(1.32)" d="M5 9.2C5 9.2 1 6.3 1 3.3A2.2 2.2 0 0 1 5 2.1a2.2 2.2 0 0 1 4 1.2c0 3-4 5.9-4 5.9Z"/>'
        + '<path fill="url(#ht)" stroke="#fff" stroke-opacity=".65" stroke-width=".4" transform="translate(23.2 14.2) rotate(18 5 5) scale(1.22)" d="M5 9.2C5 9.2 1 6.3 1 3.3A2.2 2.2 0 0 1 5 2.1a2.2 2.2 0 0 1 4 1.2c0 3-4 5.9-4 5.9Z"/>'
        + '<path fill="url(#ht)" stroke="#fff" stroke-opacity=".6" stroke-width=".38" transform="translate(.5 22.8) rotate(-14 5 5) scale(1.25)" d="M5 9.2C5 9.2 1 6.3 1 3.3A2.2 2.2 0 0 1 5 2.1a2.2 2.2 0 0 1 4 1.2c0 3-4 5.9-4 5.9Z"/>'
        + '<circle cx="29" cy="6" r="2.2" fill="#E39BFF" opacity=".45"/>'
      )
    },
    {
      id: 'striped-blue',
      vi: 'Xanh sọc neon',
      en: 'Striped Blue',
      src: fbSvgUri(
        '<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B3DFF"/><stop offset=".55" stop-color="#0018B5"/><stop offset="1" stop-color="#00095E"/></linearGradient>'
        + '<pattern id="st" width="2.25" height="36" patternUnits="userSpaceOnUse"><rect width="1.15" height="36" fill="#3D7BFF" fill-opacity=".42"/><rect x="1.15" width=".5" height="36" fill="#000428" fill-opacity=".5"/></pattern>'
        + '<radialGradient id="gl" cx=".5" cy=".52" r=".42"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".45" stop-color="#75B5FF" stop-opacity=".35"/><stop offset="1" stop-color="#0018B5" stop-opacity="0"/></radialGradient>'
        + '<pattern id="fs" width="2.25" height="36" patternUnits="userSpaceOnUse"><rect width="1.15" height="36" fill="#fff" fill-opacity=".95"/><rect x="1.15" width="1.1" height="36" fill="#DCEBFF" fill-opacity=".72"/></pattern>',
        '<rect width="36" height="36" fill="url(#bg)"/>'
        + '<rect width="36" height="36" fill="url(#st)"/>'
        + '<rect width="36" height="36" fill="url(#gl)"/>',
        'fill="url(#fs)" stroke="#CFE6FF" stroke-width=".35" stroke-opacity=".8"'
      )
    },
    {
      id: 'sky-bubbles',
      vi: 'Bong bóng xanh',
      en: 'Sky Bubbles',
      src: fbSvgUri(
        '<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1D4BFF"/><stop offset=".5" stop-color="#0085F5"/><stop offset="1" stop-color="#5B7EFF"/></linearGradient>'
        + '<radialGradient id="b1" cx=".3" cy=".3" r=".75"><stop offset="0" stop-color="#E8F6FF" stop-opacity=".8"/><stop offset=".55" stop-color="#7FD4FF" stop-opacity=".68"/><stop offset="1" stop-color="#6A6EFF" stop-opacity=".4"/></radialGradient>'
        + '<radialGradient id="b2" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#FFE6F6" stop-opacity=".9"/><stop offset=".6" stop-color="#FF9BE0" stop-opacity=".75"/><stop offset="1" stop-color="#9A7BFF" stop-opacity=".45"/></radialGradient>',
        '<rect width="36" height="36" fill="url(#bg)"/>'
        + '<circle cx="4.5" cy="9.5" r="8.2" fill="url(#b1)"/>'
        + '<circle cx="29.5" cy="30" r="8.8" fill="url(#b2)"/>'
        + '<circle cx="9.5" cy="33" r="5.5" fill="url(#b1)" opacity=".88"/>'
        + '<circle cx="31.5" cy="5.5" r="4.8" fill="url(#b2)" opacity=".75"/>'
      )
    },
    {
      id: 'prism-neon',
      vi: 'Lăng kính neon',
      en: 'Prism Neon',
      src: fbSvgUri(
        '<linearGradient id="p1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF1AD9"/><stop offset="1" stop-color="#7A2BFF"/></linearGradient>'
        + '<linearGradient id="p2" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#00E1FF"/><stop offset="1" stop-color="#5B7CFF"/></linearGradient>',
        '<rect width="36" height="36" fill="#3B6BFF"/>'
        + '<polygon points="0,0 24,0 14,19 0,14" fill="url(#p1)"/>'
        + '<polygon points="24,0 36,0 36,15 14,19" fill="#FF2B6B"/>'
        + '<polygon points="0,14 14,19 10,36 0,36" fill="#00B8F0"/>'
        + '<polygon points="14,19 36,15 36,36 10,36" fill="url(#p2)"/>'
        + '<polygon points="0,19 18,16 36,31 18,36 0,29" fill="#FF44D8" fill-opacity=".42"/>'
        + '<polygon points="18,0 36,12 18,22 4,8" fill="#FFFFFF" fill-opacity=".12"/>'
        + '<polygon points="18,16 36,18 22,36" fill="#8B00FF" fill-opacity=".5"/>'
      )
    },
    {
      id: 'liquid-chrome',
      vi: 'Kim loại xanh',
      en: 'Liquid Chrome',
      src: fbSvgUri(
        '<radialGradient id="bg" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#002BFF"/><stop offset=".6" stop-color="#000B9E"/><stop offset="1" stop-color="#020038"/></radialGradient>'
        + '<linearGradient id="sw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A5E7FF"/><stop offset=".35" stop-color="#1E68FF"/><stop offset=".7" stop-color="#00167A"/><stop offset="1" stop-color="#7FD5FF"/></linearGradient>',
        '<rect width="36" height="36" fill="url(#bg)"/>'
        + '<path fill="url(#sw)" stroke="#B8F0FF" stroke-opacity=".55" stroke-width=".45" d="M-2 7C6 2 14 7 12 15C10 22 2 21 -2 17Z"/>'
        + '<path fill="#02085E" d="M1 12.2C4.5 9.2 8.2 11.4 7.3 15.2C6.4 18.2 2.5 17.8 1 15.5Z"/>'
        + '<path fill="url(#sw)" stroke="#D4F5FF" stroke-opacity=".6" stroke-width=".45" d="M18 37C20 26 28 19 38 22V38Z"/>'
        + '<path fill="#020A70" d="M23.5 36C25 29.5 30 25.5 35.5 27.5V36Z"/>'
        + '<path fill="none" stroke="#9EE4FF" stroke-opacity=".65" stroke-width=".9" d="M6 -1C11 6 19 9 29 3"/>'
        + `<path fill="none" stroke="#5AAEFF" stroke-opacity=".38" stroke-width=".7" d="${FB_CIRCLE_PATH}"/>`
      )
    },
    {
      id: 'synthwave-grid',
      vi: 'Lưới synthwave',
      en: 'Synthwave Grid',
      src: fbSvgUri(
        '<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1A0E38"/><stop offset=".52" stop-color="#063F5C"/><stop offset=".76" stop-color="#00B8C9"/><stop offset="1" stop-color="#04263D"/></linearGradient>'
        + '<linearGradient id="ff" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".68" stop-color="#CCF6FF"/><stop offset="1" stop-color="#7EE8FF"/></linearGradient>',
        '<rect width="36" height="36" fill="url(#bg)"/>'
        + '<line x1="0" y1="12" x2="36" y2="3" stroke="#FF4FB8" stroke-width=".7" stroke-opacity=".8"/>'
        + '<line x1="0" y1="14" x2="36" y2="5" stroke="#45F5FF" stroke-width=".45" stroke-opacity=".75"/>'
        + '<path stroke="#35F5FF" stroke-width=".38" stroke-opacity=".72" fill="none" d="M0 28.5H36M0 30.8H36M0 33.4H36M18 26.5V36M13 26.5L7 36M8 26.5L0 34.5M23 26.5L29 36M28 26.5L36 34.5"/>'
        + '<path stroke="#FF4FB8" stroke-width=".3" stroke-opacity=".45" fill="none" d="M0 26.8H36"/>'
        + `<path fill="none" stroke="#45F5FF" stroke-opacity=".36" stroke-width=".7" d="${FB_CIRCLE_PATH}"/>`,
        'fill="url(#ff)" stroke="#FFFFFF" stroke-width=".35" stroke-opacity=".9"'
      )
    }
  ];

  const FB_LOGO_MAP = Object.fromEntries(FB_LOGOS.map((l) => [l.id, l.src]));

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
    downloadButton: true,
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
    fbLogo: 'default',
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
    lang: 'auto',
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
    if (!['auto', 'vi', 'en'].includes(out.lang)) out.lang = 'auto';
    if (out.fbLogo !== 'default' && !Object.hasOwn(FB_LOGO_MAP, out.fbLogo)) out.fbLogo = 'default';
    return out;
  }

  const settings = normalizeSettings(readRawStore());
  const listeners = new Set();
  const stats = { sponsored: 0, suggested: 0, pymk: 0, reels: 0, ai: 0, keyword: 0 };
  const totalHidden = () => Object.values(stats).reduce((sum, n) => sum + n, 0);

  const log = (...args) => settings.debug && console.log('[FB-Adv]', ...args);

  function getLang() {
    if (settings.lang === 'vi' || settings.lang === 'en') return settings.lang;
    const docLang = (document.documentElement?.lang || navigator.language || 'vi').toLowerCase();
    return docLang.startsWith('vi') ? 'vi' : 'en';
  }

  const tr = (vi, en) => (getLang() === 'en' ? en : vi);

  function saveSettings(patch) {
    const next = normalizeSettings({ ...settings, ...patch });
    Object.assign(settings, next);
    writeRawStore(settings);
    for (const fn of listeners) {
      try { fn(settings); } catch (err) { log('Listener lỗi:', err); }
    }
  }

  const TRACKING_PARAM_RE = /^(?:fbclid|mibextid|ref|ref_src|ref_url|__cft__|__tn__|__eep__|__xts__|paipv|eav|utm_source|utm_medium|utm_campaign|utm_term|utm_content|gclid|dclid|mc_cid|mc_eid|igshid|si)(?:\[|$)/;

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
        if (TRACKING_PARAM_RE.test(param)) {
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

  function svgEl(tag, attrs = {}) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
    return node;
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

  // Explosive / Piercing / Mystic / Sonic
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

  function gearSvg(size = 24) {
    const svg = svgEl('svg', { viewBox: '0 0 24 24', width: size, height: size, fill: 'none', 'aria-hidden': 'true' });
    svg.append(
      svgEl('path', {
        fill: 'currentColor',
        'fill-rule': 'evenodd',
        d: 'M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.49.49 0 0 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z'
      })
    );
    return svg;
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

  const styleTag = document.createElement('style');
  styleTag.id = 'pan-fb-adv-style';

  function buildPageCss() {
    const rules = [
      // Ẩn bài viết đã lọc
      '[data-pan-hidden] { display: none !important; }',
      // Nút tải Video & Reels gắn thẳng vào thanh hành động
      '[data-pan-dl="feed"] { display: flex; flex: 0 0 auto; align-items: center; box-sizing: border-box; padding: 6px 0; height: 44px; }',
      '[data-pan-dl="feed"] button { display: inline-flex; align-items: center; justify-content: center; height: 32px; padding: 0 10px; border: 0; border-radius: 6px; background: transparent; color: var(--secondary-icon, #b0b3b8); cursor: pointer; }',
      '[data-pan-dl="feed"] button:hover, [data-pan-dl="feed"] button:focus-visible { background: rgba(255, 255, 255, 0.1); outline: none; }',
      '[data-pan-dl="reel"] { display: flex; flex-direction: column; flex: 0 0 auto; align-items: center; justify-content: center; width: 48px; height: 48px; }',
      '[data-pan-dl="reel"] button { display: flex; align-items: center; justify-content: center; width: 48px; height: 48px; padding: 0; border: 0; border-radius: 50%; background: transparent; color: #ffffff; cursor: pointer; }',
      '[data-pan-dl="reel"] button:hover, [data-pan-dl="reel"] button:focus-visible { background: rgba(255, 255, 255, 0.14); outline: none; }'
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

    const logoSrc = FB_LOGO_MAP[settings.fbLogo];
    if (logoSrc) {
      rules.push(`
        a[aria-label="Facebook"]:has(> svg[viewBox="0 0 36 36"]) {
          background: url("${logoSrc}") center / 40px 40px no-repeat !important;
        }
        a[aria-label="Facebook"] > svg[viewBox="0 0 36 36"] { opacity: 0 !important; }
      `);
    }

    if (settings.customCss.trim()) {
      rules.push(settings.customCss);
    }

    return rules.join('\n');
  }

  function applyFavicon() {
    const link = document.querySelector('link[rel*="icon" i]');
    if (!link) return;
    if (!link.hasAttribute('data-pan-orig-href')) {
      link.setAttribute('data-pan-orig-href', link.getAttribute('href') || '');
      link.setAttribute('data-pan-orig-default', link.getAttribute('data-default-icon') || '');
      link.setAttribute('data-pan-orig-badged', link.getAttribute('data-badged-icon') || '');
    }
    const logoSrc = FB_LOGO_MAP[settings.fbLogo];
    const targetHref = logoSrc || link.getAttribute('data-pan-orig-href');
    const targetDef = logoSrc || link.getAttribute('data-pan-orig-default');
    const targetBadged = logoSrc || link.getAttribute('data-pan-orig-badged');
    if (link.getAttribute('href') !== targetHref) link.setAttribute('href', targetHref);
    if (link.getAttribute('data-default-icon') !== targetDef) link.setAttribute('data-default-icon', targetDef);
    if (link.getAttribute('data-badged-icon') !== targetBadged) link.setAttribute('data-badged-icon', targetBadged);
  }

  function applyPageCss() {
    const css = buildPageCss();
    if (styleTag.textContent !== css) styleTag.textContent = css;
    if (!styleTag.isConnected) (document.head || document.documentElement)?.append(styleTag);
    applyFavicon();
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
  let checkedPostButtons = new WeakMap();
  let checkedReplyButtons = new WeakMap();
  let checkedActiveDots = new WeakMap();
  let useResolveCache = new Map();
  let compiledKeywords = [];
  let keywordsCache = null;
  let widerApplied = false;
  let activeDotsApplied = false;
  let screenshotBlurApplied = false;

  function hideElement(node, reason) {
    node.setAttribute('data-pan-hidden', reason);
    stats[reason] = (stats[reason] || 0) + 1;
  }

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
        let entry = useResolveCache.get(id);
        if (entry === undefined) {
          const target = document.getElementById(id);
          if (!target) {
            entry = null;
          } else {
            const uses = target.localName === 'use' ? [target] : target.querySelectorAll('use');
            const text = (target.localName === 'text' || (!uses.length && target.textContent)) ? target.textContent : null;
            const nextRefs = [];
            for (const inner of uses) {
              nextRefs.push(inner.getAttribute('href') || inner.getAttribute('xlink:href') || '');
            }
            entry = { text, nextRefs };
          }
          useResolveCache.set(id, entry);
        }
        if (!entry) continue;
        if (entry.text) out.push(entry.text);
        if (entry.nextRefs.length) next.push(...entry.nextRefs);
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

    const kws = getCompiledKeywords();
    const needText = settings.hidePymk || settings.hideReelsRow || settings.hideSuggested || settings.hideAiPosts || kws.length > 0;
    if (!needText) return null;

    // Tránh đọc innerText (gây layout reflow) khi mọi bộ lọc văn bản đều đang tắt.
    const rawText = (post.innerText || '').replace(/\u2060/g, '');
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

    if (kws.length) {
      const fullText = rawText.toLowerCase();
      for (const kw of kws) {
        if (kw instanceof RegExp ? kw.test(rawText) : fullText.includes(kw)) return 'keyword';
      }
    }
    return null;
  }

  const POST_BTN_SEL = '[aria-posinset]:not([data-pan-hidden]) :is([role="button"], button), [role="feed"] :is([role="button"], button)';
  const REPLY_BTN_SEL_HOME = '[aria-posinset]:not([data-pan-hidden]) :is([role="button"], button), [role="feed"] :is([role="button"], button), [role="dialog"] :is([role="button"], button), [role="complementary"]:not([data-pan-hidden]) :is([role="button"], button)';
  const REPLY_BTN_SEL_ALL = `${REPLY_BTN_SEL_HOME}, [role="main"] :is([role="button"], button)`;

  function scanFeed() {
    useResolveCache.clear();
    let statsDirty = false;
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
          hideElement(post, reason);
          inspectedPosts.add(post);
          statsDirty = true;
          continue;
        }
        // Thử lại khi Facebook hydrate muộn aria-labelledby / <svg><use>.
        const tries = (postAttempts.get(post) ?? 0) + 1;
        postAttempts.set(post, tries);
        if (tries >= 8) inspectedPosts.add(post);
      }
    }

    if (settings.autoExpandPosts) {
      const postBtns = document.querySelectorAll(POST_BTN_SEL);
      for (const btn of postBtns) {
        if (expandedButtons.has(btn)) continue;
        const raw = btn.textContent || '';
        if (checkedPostButtons.get(btn) === raw) continue;
        if (btn.closest('[data-pan-hidden]')) continue;
        const txt = normalizeLabel(raw);
        if (!txt || txt.length > 40 || !EXPAND_POST_LABELS.includes(txt)) {
          checkedPostButtons.set(btn, raw);
          continue;
        }
        if (visibleArea(btn) > 0) {
          expandedButtons.add(btn);
          btn.click();
        }
      }
    }

    if (settings.autoExpandReplies) {
      const replyBtns = document.querySelectorAll(isHomePage() ? REPLY_BTN_SEL_HOME : REPLY_BTN_SEL_ALL);
      for (const btn of replyBtns) {
        if (expandedButtons.has(btn)) continue;
        const raw = btn.textContent || '';
        if (checkedReplyButtons.get(btn) === raw) continue;
        if (btn.closest('[data-pan-hidden], [role="navigation"], [role="banner"]')) continue;
        const txt = raw.replace(/[\u00a0\u200b-\u200f\u2060\ufeff]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
        if (!txt || txt.length > 120 || !EXPAND_REPLY_RE.test(txt)) {
          checkedReplyButtons.set(btn, raw);
          continue;
        }
        if (visibleArea(btn) > 0) {
          expandedButtons.add(btn);
          btn.click();
        }
      }
    }

    if (scanRightRail()) statsDirty = true;
    if (settings.widerFeed && isHomePage()) applyWiderFeed();
    else clearWiderFeed();
    scanActiveDots();
    scanScreenshotExtras();
    if (statsDirty) {
      updateBadge();
      updateStatsView();
    }
  }

  function scanRightRail() {
    if (!settings.hideSponsored) return false;
    let changed = false;
    for (const col of document.querySelectorAll('[role="complementary"]')) {
      for (const sec of col.querySelectorAll('section')) {
        if (sec.hasAttribute('data-pan-hidden') || sec.closest('[data-pan-hidden]')) continue;
        const heading = sec.querySelector('h2, h3, h4, [role="heading"]');
        const txt = normalizeLabel(heading?.innerText || heading?.textContent);
        if (txt && SPONSORED_LABELS.some((l) => txt === l)) {
          hideElement(sec, 'sponsored');
          changed = true;
        }
      }
    }
    return changed;
  }

  const ACTIVE_DOT_LABELS = ['chỉ báo trạng thái online', 'online status indicator', 'đang hoạt động', 'active now'];
  function scanActiveDots() {
    if (!settings.hideActiveDots) {
      if (!activeDotsApplied) return;
      document.querySelectorAll('[data-pan-active-dot]').forEach((n) => n.removeAttribute('data-pan-active-dot'));
      activeDotsApplied = false;
      return;
    }
    activeDotsApplied = true;
    for (const dot of document.querySelectorAll('span[data-visualcompletion="ignore"], div[data-visualcompletion="ignore"]')) {
      if (dot.hasAttribute('data-pan-active-dot')) continue;
      const raw = dot.textContent || '';
      if (!raw || raw.length > 80 || checkedActiveDots.get(dot) === raw) continue;
      if (dot.closest?.('[data-pan-active-dot]')) continue;
      if (dot.querySelector('a, img, video, [role="link"], span[data-visualcompletion="ignore"], div[data-visualcompletion="ignore"]')) {
        checkedActiveDots.set(dot, raw);
        continue;
      }
      const txt = raw.trim().toLowerCase();
      if (!txt || !ACTIVE_DOT_LABELS.some((l) => txt.includes(l))) {
        checkedActiveDots.set(dot, raw);
        continue;
      }
      const wrap = dot.parentElement;
      if (wrap && (wrap.textContent || '').trim().length <= 80 && !wrap.querySelector('a, img, video, [role="link"]')) {
        wrap.setAttribute('data-pan-active-dot', '');
      } else {
        dot.setAttribute('data-pan-active-dot', '');
      }
    }
  }

  function scanScreenshotExtras() {
    if (!settings.screenshotMode) {
      if (!screenshotBlurApplied) return;
      document.querySelectorAll('[data-pan-blur]').forEach((n) => n.removeAttribute('data-pan-blur'));
      screenshotBlurApplied = false;
      return;
    }
    screenshotBlurApplied = true;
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
    if (!widerApplied) return;
    document.querySelectorAll('[data-pan-wide]').forEach((n) => n.removeAttribute('data-pan-wide'));
    document.querySelectorAll('[data-pan-wide-fill]').forEach((n) => n.removeAttribute('data-pan-wide-fill'));
    document.querySelectorAll('[data-pan-folded]').forEach((n) => n.removeAttribute('data-pan-folded'));
    widerApplied = false;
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
    widerApplied = true;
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
    checkedPostButtons = new WeakMap();
    checkedReplyButtons = new WeakMap();
    checkedActiveDots = new WeakMap();
    useResolveCache.clear();
    for (const k of Object.keys(stats)) stats[k] = 0;
    updateBadge();
    updateStatsView();
    scheduleScan();
  }

  let audioCtx = null;
  let masterGain = null;
  let limiter = null;
  const hookedVideos = new WeakSet();
  const hookedStreams = new WeakSet();
  const pipPauseBackup = new WeakMap();
  const holdState = { active: false, timer: 0, video: null, prevRate: 1 };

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
        showToast(tr('Trình duyệt không hỗ trợ PiP.', 'Browser does not support PiP.'));
        return;
      }
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
        return;
      }
      const video = findActiveVideo();
      if (!video) {
        showToast(tr('Không tìm thấy video đang hiển thị.', 'No visible video found.'));
        return;
      }
      if (video.disablePictureInPicture) video.disablePictureInPicture = false;
      if (video.paused) await video.play().catch(() => {});
      await video.requestPictureInPicture();
    } catch (err) {
      showToast(tr('Không bật được PiP: ', 'Could not enable PiP: ') + (err?.name || tr('lỗi', 'error')));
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
    if (ev.target === uiHost || ev.target === navSlot || ev.target === leftToggleSlot || ev.target?.closest?.('[data-pan-dl]') || backdrop?.classList.contains('open')) return;
    if (ev.target?.closest?.('a, button, input, [role="button"], [role="slider"]')) return;
    const v = findActiveVideo();
    if (!v || v.paused) return;
    clearHold();
    holdState.timer = setTimeout(() => {
      holdState.active = true;
      holdState.video = v;
      holdState.prevRate = v.playbackRate;
      v.playbackRate = 2;
      showToast(tr('Đang phát 2x', 'Playing at 2x'));
    }, 300);
  }, { capture: true, passive: true });
  window.addEventListener('pointerup', clearHold, { capture: true, passive: true });
  window.addEventListener('pointercancel', clearHold, { capture: true, passive: true });
  window.addEventListener('blur', clearHold);
  window.addEventListener('contextmenu', clearHold, true);

  // Nút tải Video / Reels qua fsave.net (chỉ đặt ở thanh Like/Bình luận/Chia sẻ dưới video Bảng tin & cột nút bên phải Reels)
  const DL_LIKE_RE = /^(?:(?:bày tỏ cảm xúc|react(?:\s+with)?|gỡ|remove)\s+)?(?:thích|like|love|yêu thích|haha|wow|sad|buồn|angry|phẫn nộ|care|thương thương)(?:[\s,:]|$)/i;
  const DL_COMMENT_RE = /^(?:bình luận|comment)(?:[\s,:]|$)/i;
  const DL_SHARE_RE = /^(?:chia sẻ|share)(?:[\s,:]|$)/i;
  const DL_MORE_RE = /^(?:lựa chọn khác|more(?: options)?)$/i;
  const fbidCache = new WeakMap();

  function findVideoFbid(video) {
    const src = video.currentSrc || video.src || '';
    const cached = fbidCache.get(video);
    if (cached && cached.src === src) return cached.id;

    let id = null;
    try {
      const pageWin = typeof unsafeWindow !== 'undefined' && unsafeWindow ? unsafeWindow : window;
      const pageDoc = pageWin.document || document;
      const mount = pageDoc.querySelector('[id^="mount_"]');
      const key = mount && Object.keys(mount).find((k) => k.startsWith('__reactContainer$'));
      if (key) {
        const stack = [mount[key]];
        let visited = 0;
        while (stack.length && visited < 60000) {
          const fiber = stack.pop();
          visited++;
          if (!fiber) continue;
          const sn = fiber.stateNode;
          if (sn && sn.tagName === 'VIDEO' && (sn === video || video.isSameNode?.(sn))) {
            let cur = fiber.return;
            for (let i = 0; i < 6 && cur; i++, cur = cur.return) {
              const vid = cur.memoizedProps?.coreVideoPlayerMetaData?.videoFBID;
              if (vid) { id = String(vid); break; }
            }
            break;
          }
          if (fiber.sibling) stack.push(fiber.sibling);
          if (fiber.child) stack.push(fiber.child);
        }
      }
    } catch (err) { log('Fiber lookup lỗi:', err); }

    fbidCache.set(video, { src, id });
    return id;
  }

  function findVideoLinkUrl(video) {
    let cur = video.parentElement;
    for (let i = 0; i < 10 && cur; i++, cur = cur.parentElement) {
      if (cur.matches?.('[role="main"], body')) break;
      const link = cur.querySelector?.('a[href*="/reel/"], a[href*="/videos/"], a[href*="/watch/?"]');
      const href = link?.getAttribute('href') || '';
      const rm = href.match(/\/reel\/(\d+)/);
      if (rm) return `https://www.facebook.com/reel/${rm[1]}/`;
      const vm = href.match(/\/videos\/(?:[^/?#]+\/)?(\d+)/);
      if (vm) return `https://www.facebook.com/watch/?v=${vm[1]}`;
      const wm = href.match(/\/watch\/?\?[^#]*\bv=(\d+)/);
      if (wm) return `https://www.facebook.com/watch/?v=${wm[1]}`;
      if (cur.matches?.('[aria-posinset]')) break;
    }
    return null;
  }

  function getVideoDownloadUrl(video) {
    if (!video) return null;
    const isReelPage = location.pathname.startsWith('/reel/');
    const id = findVideoFbid(video);
    if (id) {
      if (isReelPage) return `https://www.facebook.com/reel/${id}/`;
      const post = video.closest?.('[aria-posinset]');
      if (post?.querySelector?.(`a[href*="/reel/${id}"]`)) {
        return `https://www.facebook.com/reel/${id}/`;
      }
      return `https://www.facebook.com/watch/?v=${id}`;
    }

    const fromLink = findVideoLinkUrl(video);
    if (fromLink) return fromLink;

    const rPath = location.pathname.match(/^\/reel\/(\d+)/);
    if (rPath) return `https://www.facebook.com/reel/${rPath[1]}/`;
    if (location.pathname === '/watch') {
      const v = new URLSearchParams(location.search).get('v');
      if (v && /^\d+$/.test(v)) return `https://www.facebook.com/watch/?v=${v}`;
    }
    const vPath = location.pathname.match(/\/videos\/(?:[^/]+\/)?(\d+)/);
    if (vPath) return `https://www.facebook.com/watch/?v=${vPath[1]}`;
    return null;
  }

  function openFsaveDownload(video) {
    const videoUrl = getVideoDownloadUrl(video);
    if (!videoUrl) {
      showToast(tr('Không lấy được link video này.', 'Could not get this video link.'));
      return;
    }
    const target = `https://fsave.net/${getLang() === 'en' ? 'en' : 'vi'}#url=${encodeURIComponent(videoUrl)}`;
    log('Tải qua fsave.net:', videoUrl);
    try {
      if (typeof GM_openInTab === 'function') {
        GM_openInTab(target, { active: true, insert: true, setParent: true });
        return;
      }
    } catch { /* fallback */ }
    window.open(target, '_blank', 'noopener');
  }

  function downloadIconSvg(size) {
    const svg = svgEl('svg', {
      viewBox: '0 0 24 24', width: size, height: size,
      fill: 'none', stroke: 'currentColor', 'stroke-width': 2,
      'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true'
    });
    svg.append(
      svgEl('path', { d: 'M12 3v12m0 0-4.5-4.5M12 15l4.5-4.5' }),
      svgEl('path', { d: 'M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2' })
    );
    return svg;
  }

  function createDlItem(kind, getVideo) {
    const label = tr('Tải video (fsave.net)', 'Download video (fsave.net)');
    const btn = el('button', {
      type: 'button',
      title: label,
      'aria-label': label,
      onclick: (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        openFsaveDownload(getVideo());
      }
    }, downloadIconSvg(kind === 'reel' ? 24 : 20));
    return el('div', { dataset: { panDl: kind } }, btn);
  }

  function hasActionBtn(container, re) {
    for (const b of container.querySelectorAll('[role="button"][aria-label]')) {
      if (b.closest('[role="toolbar"]')) continue;
      if (re.test(b.getAttribute('aria-label') || '')) return true;
    }
    return false;
  }

  function findFeedVideoBar(post) {
    for (const shareBtn of post.querySelectorAll('[role="button"][aria-label]')) {
      if (shareBtn.closest('[aria-posinset]') !== post) continue;
      if (!DL_SHARE_RE.test(shareBtn.getAttribute('aria-label') || '')) continue;
      let cur = shareBtn.parentElement;
      for (let i = 0; i < 6 && cur && cur !== post; i++, cur = cur.parentElement) {
        if (getComputedStyle(cur).flexDirection !== 'row') continue;
        if (cur.children.length < 3) continue;
        if (!hasActionBtn(cur, DL_LIKE_RE) || !hasActionBtn(cur, DL_COMMENT_RE)) continue;
        let shareWrap = shareBtn;
        while (shareWrap.parentElement && shareWrap.parentElement !== cur) shareWrap = shareWrap.parentElement;
        if (shareWrap.parentElement === cur) return { bar: cur, shareWrap };
      }
    }
    return null;
  }

  function findReelVideoFromCol(col) {
    let cur = col.parentElement;
    for (let i = 0; i < 10 && cur && cur !== document.body; i++, cur = cur.parentElement) {
      const vids = cur.querySelectorAll('video');
      if (vids.length === 1) return vids[0];
      if (vids.length > 1) break;
    }
    return null;
  }

  function removeDownloadButtons() {
    for (const node of document.querySelectorAll('[data-pan-dl]')) node.remove();
  }

  function refreshDownloadButtonLabels() {
    const label = tr('Tải video (fsave.net)', 'Download video (fsave.net)');
    for (const btn of document.querySelectorAll('[data-pan-dl] button')) {
      btn.title = label;
      btn.setAttribute('aria-label', label);
    }
  }

  function syncDownloadButtons() {
    if (!settings.downloadButton) {
      removeDownloadButtons();
      return;
    }

    // 1. Thanh Like / Bình luận / Chia sẻ dưới bài video Bảng tin
    for (const post of document.querySelectorAll('[aria-posinset]:not([data-pan-hidden])')) {
      if (!post.querySelector('video')) {
        post.querySelector('[data-pan-dl="feed"]')?.remove();
        continue;
      }
      if (post.querySelector('[data-pan-dl="feed"]')) continue;
      const found = findFeedVideoBar(post);
      if (!found) continue;
      const item = createDlItem('feed', () => post.querySelector('video'));
      found.bar.insertBefore(item, found.shareWrap.nextSibling);
    }

    // 2. Cột nút dọc bên phải trên trang Reels
    if (!location.pathname.startsWith('/reel/')) return;
    for (const moreBtn of document.querySelectorAll('[role="button"][aria-label]')) {
      if (moreBtn.closest('[role="banner"]')) continue;
      if (!DL_MORE_RE.test(moreBtn.getAttribute('aria-label') || '')) continue;
      let cur = moreBtn.parentElement;
      for (let i = 0; i < 5 && cur && cur !== document.body; i++, cur = cur.parentElement) {
        if (getComputedStyle(cur).flexDirection !== 'column') continue;
        if (cur.children.length < 4) continue;
        if (!hasActionBtn(cur, DL_LIKE_RE) || !hasActionBtn(cur, DL_COMMENT_RE) || !hasActionBtn(cur, DL_SHARE_RE)) continue;
        if (cur.getBoundingClientRect().height <= 0) break;
        if (cur.querySelector('[data-pan-dl="reel"]')) break;
        const col = cur;
        col.appendChild(createDlItem('reel', () => findReelVideoFromCol(col) || findActiveVideo()));
        break;
      }
    }
  }

  const COMMENT_TRIGGERS = ['most relevant', 'phù hợp nhất', 'top comments', 'bình luận hàng đầu'];
  const COMMENT_TARGETS = ['all comments', 'tất cả bình luận'];
  const commentHandled = new WeakSet();
  const commentAttempts = new WeakMap();
  let commentRunning = false;

  async function runAllComments() {
    if (!settings.allComments || commentRunning || document.hidden) return;
    if ([...document.querySelectorAll('[role="menu"]')].some((m) => m.getClientRects().length > 0)) return;
    commentRunning = true;
    try {
      for (const btn of document.querySelectorAll('[role="button"], button')) {
        if (!settings.allComments || document.hidden) break;
        if (commentHandled.has(btn) || (commentAttempts.get(btn) ?? 0) >= 2) continue;
        if (btn.closest('[data-pan-hidden], [role="navigation"], [role="banner"]')) continue;
        const txt = normalizeLabel(btn.textContent);
        if (!txt || txt.length > 50 || !COMMENT_TRIGGERS.some((t) => txt === t)) continue;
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
            if (t && COMMENT_TARGETS.some((x) => t.startsWith(x)) && item.getClientRects().length && t.length < bestLen) {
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

  function warnUnknownStorySeen(url, text) {
    if (!settings.debug || !text) return;
    if (/stor(?:y|ies)/i.test(text) && /seen/i.test(text) && !STORY_SEEN_RE.test(text)) {
      log('Cảnh báo: request GraphQL có dấu hiệu Story seen nhưng chưa khớp STORY_SEEN_RE:', url, String(text).slice(0, 160));
    }
  }

  function isStorySeenRequest(url, body) {
    const href = typeof url === 'string' ? url : url?.href;
    if (typeof href === 'string') {
      if (STORY_SEEN_RE.test(href)) return true;
      if (/graphql/i.test(href)) warnUnknownStorySeen(href, href);
    }
    if (!body) return false;
    const isGraphql = typeof href === 'string' && /graphql/i.test(href);
    if (typeof body === 'string') {
      if (STORY_SEEN_RE.test(body)) return true;
      if (isGraphql) warnUnknownStorySeen(href, body);
      return false;
    }
    try {
      if (typeof body.get === 'function') {
        const friendly = body.get('fb_api_req_friendly_name');
        if (friendly != null) {
          const name = String(friendly);
          if (STORY_SEEN_RE.test(name)) return true;
          if (isGraphql) warnUnknownStorySeen(href, name);
        }
        if (typeof body.entries === 'function') {
          for (const [, v] of body.entries()) {
            if (typeof v !== 'string') continue;
            if (STORY_SEEN_RE.test(v)) return true;
            if (isGraphql) warnUnknownStorySeen(href, v);
          }
        }
        return false;
      }
      if (ArrayBuffer.isView(body) || body instanceof ArrayBuffer || Object.prototype.toString.call(body) === '[object ArrayBuffer]') {
        const bytes = ArrayBuffer.isView(body)
          ? new Uint8Array(body.buffer, body.byteOffset, Math.min(body.byteLength, 16384))
          : new Uint8Array(body, 0, Math.min(body.byteLength, 16384));
        const decoded = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
        if (STORY_SEEN_RE.test(decoded)) return true;
        if (isGraphql) warnUnknownStorySeen(href, decoded);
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
    .brand-badge {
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
    .logo-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(66px, 1fr)); gap: 8px; }
    .logo-opt {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 5px;
      padding: 7px 4px;
      border-radius: 10px;
      border: 1.5px solid var(--border);
      background: var(--input-bg);
      color: var(--muted);
      font: 600 10px/1.2 inherit;
      cursor: pointer;
      transition: border-color .12s ease, background .12s ease, transform .1s ease, color .12s ease;
    }
    .logo-opt img, .logo-opt svg { width: 40px; height: 40px; display: block; object-fit: contain; }
    .logo-opt:hover { border-color: var(--primary); color: var(--fg); transform: translateY(-1px); }
    .logo-opt.active { border-color: var(--primary); background: var(--glow); color: var(--fg); box-shadow: 0 0 12px var(--glow); }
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
  let navBtn = null;
  let searchInput = null;
  let closeBtn = null;
  let ftrHint = null;
  let toastBox = null;
  let toastTimer = 0;
  let leftSidebarActive = false;
  let activeTab = 'feed';
  let searchQuery = '';

  const TABS = [
    { id: 'feed', icon: '◈', label: { vi: 'Bảng tin', en: 'Feed' } },
    { id: 'video', icon: '▸', label: { vi: 'Video & Âm', en: 'Video & Audio' } },
    { id: 'privacy', icon: '◇', label: { vi: 'Riêng tư', en: 'Privacy' } },
    { id: 'appearance', icon: '◐', label: { vi: 'Giao diện', en: 'Appearance' } },
    { id: 'system', icon: '≡', label: { vi: 'Thống kê', en: 'System' } }
  ];

  const STAT_ITEMS = [
    ['sponsored', 't-explosive', 'Quảng cáo', 'Sponsored'],
    ['suggested', 't-piercing', 'Gợi ý', 'Suggested'],
    ['pymk', 't-mystic', 'Gợi ý kết bạn', 'PYMK'],
    ['reels', 't-mystic', 'Dải Reels', 'Reels row'],
    ['ai', 't-sonic', 'Bài AI', 'AI posts'],
    ['keyword', 't-success', 'Từ khóa', 'Keywords']
  ];

  const FEED_WIDTHS = ['800', '900', '1000', '1200', '1400'];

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
      navBtn = el('button', {
        type: 'button',
        class: 'nav-btn',
        title: 'Facebook Advanced',
        'aria-label': tr('Mở cài đặt Facebook Advanced', 'Open Facebook Advanced settings'),
        onclick: (ev) => {
          ev.stopPropagation();
          togglePanel();
        }
      }, gearSvg(24), fabBadge);
      navShadow.append(el('style', { text: NAV_BTN_CSS }), navBtn);
    }
    nav.prepend(navSlot);
    updateBadge();
  }

  function findLeftSidebar() {
    return document.querySelector('[role="navigation"][aria-label="Lối tắt" i], [role="navigation"][aria-label="Shortcuts" i]');
  }

  function clearLeftSidebarUi() {
    if (!leftSidebarActive && !leftToggleSlot) return;
    document.querySelectorAll('[data-pan-header-shifted]').forEach((n) => n.removeAttribute('data-pan-header-shifted'));
    document.querySelectorAll('[data-pan-left-collapsed]').forEach((n) => n.removeAttribute('data-pan-left-collapsed'));
    document.querySelectorAll('[data-pan-left-sidebar]').forEach((n) => n.removeAttribute('data-pan-left-sidebar'));
    document.querySelectorAll('[data-pan-left-title]').forEach((n) => {
      n.removeAttribute('title');
      n.removeAttribute('data-pan-left-title');
    });
    if (leftToggleSlot) leftToggleSlot.style.display = 'none';
    leftSidebarActive = false;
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
    leftSidebarActive = true;

    const collapsed = Boolean(settings.leftSidebarCollapsed);
    leftNav.setAttribute('data-pan-left-sidebar', '');
    if (collapsed) leftNav.setAttribute('data-pan-left-collapsed', '');
    else leftNav.removeAttribute('data-pan-left-collapsed');

    if (leftToggleBtn) {
      const label = collapsed
        ? tr('Mở rộng thanh bên trái', 'Expand left sidebar')
        : tr('Thu gọn thanh bên trái', 'Collapse left sidebar');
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

  const section = (vi, en) => el('div', { class: 'section-title', text: tr(vi, en) });

  function settingCard(title, desc, control, col = false, searchText = `${title} ${desc}`) {
    return el('div', { class: col ? 'card col' : 'card', dataset: { search: searchText.toLowerCase() } },
      el('div', { class: 'meta' },
        el('div', { class: 'title', text: title }),
        el('div', { class: 'desc', text: desc })
      ),
      control
    );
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
    return settingCard(title, desc, el('label', { class: 'switch' }, input, el('span', { class: 'slider' })));
  }

  function selectCard(key, title, desc, choices, onChange) {
    const id = `pan-fb-adv-${key}`;
    const sel = el('select', {
      id,
      name: id,
      'aria-label': title,
      onchange: () => {
        saveSettings({ [key]: sel.value });
        onChange?.(sel.value);
      }
    }, choices.map((c) => el('option', { value: c.value, selected: settings[key] === c.value, text: c.label })));
    return settingCard(title, desc, sel);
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
    return settingCard(title, desc, el('div', { class: 'row' }, slider, readout));
  }

  function textareaCard(key, id, title, desc, ariaLabel, placeholder, searchText, onChange) {
    return settingCard(title, desc, el('textarea', {
      id,
      name: id,
      'aria-label': ariaLabel,
      placeholder,
      value: settings[key],
      onchange: (ev) => onChange(ev.target.value)
    }), true, searchText);
  }

  function fbDefaultLogoSvg() {
    const svg = svgEl('svg', { viewBox: '0 0 36 36', width: 40, height: 40, fill: 'none', 'aria-hidden': 'true' });
    svg.append(
      svgEl('path', { fill: '#0866FF', d: FB_CIRCLE_PATH }),
      svgEl('path', { fill: '#FFFFFF', d: FB_F_PATH })
    );
    return svg;
  }

  function logoPickerCard() {
    const items = [
      { id: 'default', label: tr('Mặc định', 'Default'), preview: fbDefaultLogoSvg() },
      ...FB_LOGOS.map((l) => ({
        id: l.id,
        label: tr(l.vi, l.en),
        preview: el('img', { src: l.src, alt: '' })
      }))
    ];
    const grid = el('div', { class: 'logo-grid', role: 'group', 'aria-label': tr('Chọn logo Facebook', 'Choose Facebook logo') });
    for (const item of items) {
      const active = settings.fbLogo === item.id;
      const btn = el('button', {
        type: 'button',
        class: `logo-opt${active ? ' active' : ''}`,
        dataset: { logo: item.id },
        'aria-pressed': active ? 'true' : 'false',
        title: item.label,
        onclick: () => {
          saveSettings({ fbLogo: item.id });
          for (const b of grid.querySelectorAll('.logo-opt')) {
            const on = b.dataset.logo === item.id;
            b.classList.toggle('active', on);
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
          }
        }
      }, item.preview, el('span', { text: item.label }));
      grid.append(btn);
    }
    return settingCard(
      tr('Logo Facebook', 'Facebook logo'),
      tr('Đổi logo góc trên bên trái (Trang chủ & Reels) và favicon tab trình duyệt.', 'Change the top-left logo (Home & Reels) and browser tab favicon.'),
      grid,
      true,
      'logo facebook icon favicon biểu tượng'
    );
  }

  const TAB_BUILDERS = {
    feed: () => [
      section('Dọn rác Bảng tin', 'Clean up Feed'),
      toggleCard('hideSponsored',
        tr('Ẩn bài viết Được tài trợ', 'Hide Sponsored posts'),
        tr('Phát hiện và ẩn quảng cáo theo nhãn song ngữ Việt/Anh.', 'Detect and hide ads using Vietnamese/English labels.'),
        () => resetHiddenPosts()),
      toggleCard('hideSuggested',
        tr('Ẩn bài viết Gợi ý cho bạn', 'Hide Suggested posts'),
        tr('Ẩn các bài Facebook tự chèn từ trang/nhóm chưa theo dõi.', 'Hide posts inserted from unfollowed pages/groups.'),
        () => resetHiddenPosts()),
      toggleCard('hidePymk',
        tr('Ẩn Những người bạn có thể biết', 'Hide People You May Know'),
        tr('Loại bỏ khung gợi ý kết bạn giữa Bảng tin.', 'Remove friend suggestion cards from the Feed.'),
        () => resetHiddenPosts()),
      toggleCard('hideReelsRow',
        tr('Ẩn hàng Reels trên Bảng tin', 'Hide Reels row in Feed'),
        tr('Giấu các dải Reels xen giữa bài viết.', 'Hide Reels shelves between posts.'),
        () => resetHiddenPosts()),
      toggleCard('hideStories',
        tr('Ẩn thanh Tin (Stories)', 'Hide Stories bar'),
        tr('Ẩn hàng Tin ở đầu Trang chủ.', 'Hide the Stories row at the top of Home.')),
      toggleCard('hideAiPosts',
        tr('Ẩn bài viết gắn nhãn AI', 'Hide AI-labeled posts'),
        tr('Ẩn bài có nhãn "Được tạo bằng AI" / "AI info".', 'Hide posts labeled "AI info" / "Made with AI".'),
        () => resetHiddenPosts()),
      toggleCard('autoExpandPosts',
        tr('Tự động mở "Xem thêm" bài viết dài', 'Auto-expand long posts'),
        tr('Tự bấm mở rộng nội dung bài khi cuộn tới.', 'Automatically click "See more" as you scroll.')),
      section('Lọc tùy chỉnh & Độ rộng', 'Custom Filter & Width'),
      textareaCard('keywords', 'pan-fb-adv-keywords',
        tr('Ẩn theo từ khóa / regex (mỗi dòng 1 mục)', 'Hide by keyword / regex (one per line)'),
        tr('Dòng bắt đầu bằng # là ghi chú. Hỗ trợ regex dạng re:/pattern/i.', 'Lines starting with # are comments. Supports regex like re:/pattern/i.'),
        tr('Danh sách từ khóa hoặc regex cần ẩn', 'List of keywords or regex to hide'),
        tr('ví dụ:\nbán đất\nre:/tuyển ctv|việc nhẹ/i', 'example:\ncrypto\nre:/giveaway|spam/i'),
        'từ khóa regex chặn bài viết keyword filter',
        (val) => { saveSettings({ keywords: val }); resetHiddenPosts(); }),
      toggleCard('widerFeed',
        tr('Mở rộng Bảng tin Trang chủ', 'Wider Home Feed'),
        tr('Cho phép cột bài viết rộng hơn trên màn hình lớn.', 'Allow the post column to expand on large screens.')),
      selectCard('feedWidth',
        tr('Chiều rộng Bảng tin', 'Feed width'),
        tr('Áp dụng khi bật "Mở rộng Bảng tin Trang chủ".', 'Applies when "Wider Home Feed" is enabled.'),
        [
          ...FEED_WIDTHS.map((w) => ({ value: w, label: `${w} px` })),
          { value: 'full', label: tr('Toàn màn hình', 'Full width') }
        ])
    ],

    video: () => [
      section('Âm thanh (MediaSourceHandle Ready)', 'Audio (MediaSourceHandle Ready)'),
      toggleCard('volumeBoost',
        tr('Khuếch đại âm lượng vượt 100%', 'Boost volume above 100%'),
        tr('Dùng Web Audio + limiter chống méo, hỗ trợ srcObject/MediaSourceHandle.', 'Uses Web Audio + limiter to prevent clipping, supports srcObject/MediaSourceHandle.'), (on) => {
        if (on) {
          const c = ensureAudioContext();
          if (c && c.state !== 'running') c.resume().catch(() => {});
        }
        updateGainValue();
        scanVideos();
      }),
      rangeCard('volumeGain',
        tr('Hệ số khuếch đại', 'Boost gain'),
        tr('Độ lớn trước limiter (khuyến nghị 1.5x – 2.5x).', 'Pre-limiter gain (recommended 1.5x – 2.5x).'),
        1, 4, 0.1, (v) => `${v.toFixed(1)}x`),
      section('Điều khiển phát video', 'Video Playback Controls'),
      toggleCard('keepSpeed',
        tr('Cố định tốc độ phát video', 'Lock video playback speed'),
        tr('Áp dụng mức tốc độ dưới đây cho mọi video trên trang.', 'Apply the speed below to every video on the page.'),
        () => scanVideos()),
      rangeCard('playbackSpeed',
        tr('Tốc độ phát', 'Playback speed'),
        tr('Chỉnh từ 0.5x đến 3.0x.', 'Adjust from 0.5x to 3.0x.'),
        0.5, 3, 0.25, (v) => `${v.toFixed(2).replace(/\.00$/, '.0')}x`),
      toggleCard('holdReel2x',
        tr('Giữ chuột trên Reels để tua 2x', 'Hold on Reels for 2x speed'),
        tr('Nhấn giữ >300ms ở vùng trống trên Reels để tăng tốc.', 'Press and hold >300ms on an empty area of a Reel to speed up.')),
      toggleCard('enablePiP',
        tr('Bật PiP bằng phím Q', 'Toggle PiP with Q'),
        tr('Nhấn Q để bật/tắt cửa sổ nổi và chặn tự tạm dừng khi cuộn đi.', 'Press Q to toggle Picture-in-Picture and block auto-pause on scroll.')),
      toggleCard('downloadButton',
        tr('Nút tải Video & Reels', 'Video & Reels download button'),
        tr('Thêm nút tải vào thanh Like/Bình luận/Chia sẻ dưới video Bảng tin và cột nút bên phải Reels (bên thứ ba, có thể cần giải captcha nếu được yêu cầu).', 'Add a download button to the Like/Comment/Share bar under Feed videos and the right-side Reels column (third-party site).'),
        () => syncDownloadButtons()),
      toggleCard('pauseOffscreen',
        tr('Tự dừng video khi cuộn qua', 'Pause offscreen videos'),
        tr('Tạm dừng video khi khuất hẳn khỏi màn hình.', 'Pause videos when they scroll completely out of view.')),
      toggleCard('keepControls',
        tr('Luôn hiện thanh điều khiển video', 'Always show video controls'),
        tr('Ngăn thanh tua mờ đi khi rời chuột.', 'Keep the seek bar visible when moving the pointer away.')),
      toggleCard('frameStepKeys',
        tr('Tua từng khung hình bằng phím , và .', 'Step frames with , and . keys'),
        tr('Khi video đang tạm dừng, nhấn , (lùi) hoặc . (tiến) ~1/30 giây.', 'When paused, press , (back) or . (forward) by ~1/30s.'))
    ],

    privacy: () => [
      section('Bình luận', 'Comments'),
      toggleCard('allComments',
        tr('Tự chọn "Tất cả bình luận"', 'Auto-select "All comments"'),
        tr('Tự chuyển từ "Phù hợp nhất" / "Bình luận hàng đầu" (chỉ có trên bài Facebook hiện nút sắp xếp).', 'Switch from "Most relevant" / "Top comments" on posts that show the sort menu.'),
        () => runAllComments()),
      toggleCard('autoExpandReplies',
        tr('Tự mở phản hồi thu gọn', 'Auto-expand collapsed replies'),
        tr('Tự bấm "Xem X phản hồi", "Xem tất cả X phản hồi", "... đã trả lời · X phản hồi".', 'Auto-click "View X replies", "View all X replies", "... replied · X replies".')),
      section('Liên kết & Bảo mật', 'Links & Privacy'),
      toggleCard('cleanLinks',
        tr('Làm sạch liên kết theo dõi', 'Strip tracking parameters'),
        tr('Xóa fbclid, utm_*, __cft__, __tn__... khi click liên kết.', 'Remove fbclid, utm_*, __cft__, __tn__... on link clicks.')),
      toggleCard('directLinks',
        tr('Mở thẳng liên kết ngoài', 'Open external links directly'),
        tr('Bỏ qua trang trung gian l.facebook.com/l.php.', 'Bypass the l.facebook.com/l.php redirector.')),
      toggleCard('screenshotMode',
        tr('Chế độ chụp màn hình', 'Screenshot mode'),
        tr('Làm mờ tên, ảnh đại diện và tên nhóm để chia sẻ an toàn.', 'Blur names, avatars, and group names for safer sharing.')),
      toggleCard('blockStorySeen',
        tr('Chặn "Đã xem" Story', 'Block Story "Seen" status'),
        tr('Chặn gửi trạng thái đã xem Story qua fetch/XHR/sendBeacon (best-effort: có thể trượt nếu Meta đổi mutation/doc_id; mặc định tắt, nên tải lại trang sau khi bật hoặc tắt).', 'Block Story seen-state requests via fetch/XHR/sendBeacon (best-effort: may miss if Meta renames the mutation/doc_id; off by default, reload after toggling on or off).'), (on) => {
        if (on) {
          installStorySeenBlocker();
          showToast(tr(
            'Đã bật chặn "Đã xem" Story (nên tải lại trang nếu vừa mở Story).',
            'Story "Seen" blocker enabled (reload if a Story is already open).'
          ));
        }
      })
    ],

    appearance: () => [
      section('Phong cách & Hiển thị', 'Style & Display'),
      logoPickerCard(),
      toggleCard('amoledDark',
        tr('Chủ đề đen AMOLED', 'AMOLED dark theme'),
        tr('Đổi nền xám tối của Facebook dark mode sang đen tuyền #000.', 'Turn Facebook dark mode surfaces into pure #000 black.')),
      toggleCard('hideActiveDots',
        tr('Ẩn chấm xanh hoạt động', 'Hide green active dots'),
        tr('Ẩn trạng thái online trên avatar bạn bè.', 'Hide online status indicators on friend avatars.')),
      toggleCard('hideTabBadges',
        tr('Ẩn chấm số đỏ trên tab', 'Hide red tab badges'),
        tr('Giảm gây xao nhãng trên thanh điều hướng.', 'Reduce distractions on the top navigation bar.')),
      toggleCard('noTransitions',
        tr('Tắt hiệu ứng chuyển cảnh', 'Disable transitions'),
        tr('Menu và hộp thoại mở tức thì, nhẹ máy hơn.', 'Open menus and dialogs instantly with lower overhead.')),
      toggleCard('hideMetaPromos',
        tr('Ẩn lối tắt Meta AI / quảng cáo', 'Hide Meta AI / ad shortcuts'),
        tr('Ẩn liên kết meta.ai, ad_center, business trên thanh bên.', 'Hide meta.ai, ad_center, and business links in the sidebar.')),
      toggleCard('collapsibleLeftSidebar',
        tr('Thu gọn thanh trái', 'Collapsible left sidebar'),
        tr('Thêm nút ≡ cạnh logo Facebook để thu/mở thanh bên trái thành dải icon.', 'Add a ≡ button beside the Facebook logo to collapse the left sidebar to icons.'),
        () => syncLeftSidebar()),
      toggleCard('hideRightSidebar',
        tr('Ẩn thanh bên phải', 'Hide right sidebar'),
        tr('Ẩn cột bên phải (#right_rail_container) ở Trang chủ và bài viết đang mở, không ẩn khung bình luận Reels/Ảnh.', 'Hide #right_rail_container on Home and post views, keeping Reels/Photo comment panels.')),
      textareaCard('customCss', 'pan-fb-adv-custom-css',
        tr('CSS tùy chỉnh', 'Custom CSS'),
        tr('Áp dụng trực tiếp lên Facebook sau mọi quy tắc có sẵn.', 'Applied directly to Facebook after all built-in rules.'),
        tr('CSS tùy chỉnh', 'Custom CSS'),
        tr('/* Ví dụ: bo góc mềm hơn */\n[aria-posinset] { border-radius: 14px; }', '/* Example: softer corners */\n[aria-posinset] { border-radius: 14px; }'),
        'css tùy chỉnh style custom',
        (val) => saveSettings({ customCss: val }))
    ],

    system: () => {
      const fileInput = el('input', {
        type: 'file', accept: 'application/json,.json', style: 'display:none',
        onchange: async () => {
          const f = fileInput.files?.[0];
          if (!f) return;
          try {
            const parsed = JSON.parse(await f.text());
            saveSettings(parsed?.settings ?? parsed);
            applyUiLang();
            resetHiddenPosts();
            showToast(tr('Đã nhập cấu hình thành công!', 'Settings imported successfully!'));
          } catch {
            showToast(tr('Tệp cấu hình không hợp lệ.', 'Invalid settings file.'));
          }
          fileInput.value = '';
        }
      });

      return [
        section('Thống kê phiên hiện tại', 'Current Session Stats'),
        el('div', { class: 'stat-grid' },
          STAT_ITEMS.map(([key, tone, vi, en]) =>
            el('div', { class: `stat-box ${tone}`, dataset: { stat: key } },
              el('div', { class: 'stat-num', text: String(stats[key]) }),
              el('div', { class: 'stat-lbl', text: tr(vi, en) })
            )
          )
        ),
        section('Ngôn ngữ & Sao lưu', 'Language & Backup'),
        selectCard('lang',
          tr('Ngôn ngữ giao diện', 'Interface language'),
          tr('Tự động theo ngôn ngữ Facebook hoặc trình duyệt.', 'Automatically follows Facebook or browser language.'), [
            { value: 'auto', label: tr('Tự động (Auto)', 'Auto') },
            { value: 'vi', label: 'Tiếng Việt' },
            { value: 'en', label: 'English' }
          ], () => applyUiLang()),
        el('div', { class: 'card col' },
          el('div', { class: 'desc', text: tr('Mở nhanh: bấm nút bánh răng trên topbar hoặc giữ logo Facebook 0.5 giây.', 'Quick open: click the gear button in the topbar or hold the Facebook logo for 0.5s.') }),
          el('div', { class: 'row' },
            el('button', {
              type: 'button', class: 'btn', text: tr('Xuất cấu hình (.json)', 'Export settings (.json)'),
              onclick: () => {
                const blob = new Blob([JSON.stringify({ app: 'Facebook Advanced', author: 'Pan', version: VERSION, settings }, null, 2)], { type: 'application/json' });
                const a = el('a', { href: URL.createObjectURL(blob), download: `facebook-advanced-pan-${new Date().toISOString().slice(0, 10)}.json` });
                a.click();
                setTimeout(() => URL.revokeObjectURL(a.href), 1500);
                showToast(tr('Đã tải tệp cấu hình!', 'Settings file downloaded!'));
              }
            }),
            el('button', { type: 'button', class: 'btn alt', text: tr('Nhập cấu hình', 'Import settings'), onclick: () => fileInput.click() }),
            el('button', {
              type: 'button', class: 'btn ghost', text: tr('Quét lại bảng tin', 'Rescan feed'),
              onclick: () => { resetHiddenPosts(); showToast(tr('Đã quét lại bảng tin.', 'Feed rescanned.')); }
            }),
            el('button', {
              type: 'button', class: 'btn ghost', text: tr('Đặt lại mặc định', 'Reset defaults'),
              onclick: () => {
                saveSettings({ ...DEFAULT_SETTINGS });
                resetHiddenPosts();
                applyUiLang();
                showToast(tr('Đã đặt lại cài đặt mặc định.', 'Default settings restored.'));
              }
            }),
            fileInput
          )
        ),
        toggleCard('debug',
          tr('Bật log debug trong Console', 'Enable debug logs in Console'),
          tr('In thông tin chi tiết với tiền tố [FB-Adv].', 'Print detailed logs with the [FB-Adv] prefix.'))
      ];
    }
  };

  const buildTabNodes = (tabId) => (TAB_BUILDERS[tabId] || TAB_BUILDERS.feed)();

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
      contentBox.append(el('div', {
        class: 'desc',
        text: tr(
          `Không tìm thấy mục nào khớp "${searchQuery.trim()}".`,
          `No settings match "${searchQuery.trim()}".`
        )
      }));
    }
  }

  function applyUiLang() {
    if (navBtn) {
      navBtn.setAttribute('aria-label', tr('Mở cài đặt Facebook Advanced', 'Open Facebook Advanced settings'));
    }
    if (searchInput) {
      const ph = tr('Tìm cài đặt...', 'Search settings...');
      searchInput.placeholder = ph;
      searchInput.setAttribute('aria-label', tr('Tìm cài đặt', 'Search settings'));
    }
    if (closeBtn) {
      closeBtn.title = tr('Đóng (Esc)', 'Close (Esc)');
      closeBtn.setAttribute('aria-label', tr('Đóng cài đặt', 'Close settings'));
    }
    if (navBox) {
      navBox.setAttribute('aria-label', tr('Menu cài đặt', 'Settings menu'));
      for (const t of TABS) {
        const span = navBox.querySelector(`.tab[data-tab="${t.id}"] > span`);
        if (span) span.textContent = `${t.icon} ${tr(t.label.vi, t.label.en)}`;
      }
    }
    if (ftrHint) {
      ftrHint.textContent = tr(
        'Q: PiP · Giữ logo FB: mở nhanh · Esc: đóng',
        'Q: PiP · Hold FB logo: quick open · Esc: close'
      );
    }
    syncLeftSidebar();
    refreshDownloadButtonLabels();
    renderTab();
  }

  function openPanel(tabId) {
    if (!uiHost?.isConnected) mountUi();
    if (tabId) activeTab = tabId;
    applyUiLang();
    backdrop.classList.add('open');
  }

  function closePanel() {
    backdrop?.classList.remove('open');
  }

  function togglePanel() {
    if (backdrop?.classList.contains('open')) closePanel();
    else openPanel();
  }

  function mountUi() {
    if (!uiHost?.isConnected) {
      uiHost = document.createElement('div');
      uiHost.id = 'pan-fb-advanced-ui';
      shadow = uiHost.attachShadow({ mode: 'open' });

      const style = el('style', { text: UI_CSS });
      toastBox = el('div', { class: 'toast', role: 'status' });

      searchInput = el('input', {
        id: 'pan-fb-adv-search',
        name: 'pan-fb-adv-search',
        class: 'search',
        type: 'search',
        placeholder: tr('Tìm cài đặt...', 'Search settings...'),
        'aria-label': tr('Tìm cài đặt', 'Search settings'),
        oninput: () => { searchQuery = searchInput.value; renderTab(); }
      });

      navBox = el('nav', { class: 'nav', 'aria-label': tr('Menu cài đặt', 'Settings menu') },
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
        }, el('span', null, `${t.icon} ${tr(t.label.vi, t.label.en)}`)))
      );

      contentBox = el('div', { class: 'content' });

      closeBtn = el('button', {
        type: 'button',
        class: 'icon-btn',
        title: tr('Đóng (Esc)', 'Close (Esc)'),
        'aria-label': tr('Đóng cài đặt', 'Close settings'),
        text: '×',
        onclick: closePanel
      });

      ftrHint = el('span', {
        text: tr(
          'Q: PiP · Giữ logo FB: mở nhanh · Esc: đóng',
          'Q: PiP · Hold FB logo: quick open · Esc: close'
        )
      });

      const panel = el('div', { class: 'panel', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'pan-fb-adv-title', onclick: (e) => e.stopPropagation() },
        el('div', { class: 'corner tl' }),
        el('div', { class: 'corner tr' }),
        el('div', { class: 'corner bl' }),
        el('div', { class: 'corner br' }),
        el('div', { class: 'hdr' },
          cornerDecorSvg(),
          el('div', { class: 'brand-badge' }, gearSvg(26)),
          el('div', { class: 'brand' },
            el('div', { class: 'brand-row' },
              el('h1', { id: 'pan-fb-adv-title', text: 'Facebook Advanced' }),
              el('span', { class: 'os-tag', text: `v${VERSION}` })
            ),
            el('div', { class: 'subtitle', text: 'https://github.com/Sang-gg/web-script' })
          ),
          el('div', { class: 'hdr-right' },
            searchInput,
            closeBtn
          )
        ),
        el('div', { class: 'body' }, navBox, contentBox),
        el('div', { class: 'ftr' },
          ftrHint,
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
      syncDownloadButtons();
      if (settings.allComments) runAllComments();
    }, 300);
  }

  listeners.add(() => {
    applyPageCss();
    syncLeftSidebar();
    syncDownloadButtons();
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

  log(tr(`Facebook Advanced v${VERSION} đã khởi động.`, `Facebook Advanced v${VERSION} started.`));
})();
