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
