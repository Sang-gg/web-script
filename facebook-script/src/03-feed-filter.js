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
