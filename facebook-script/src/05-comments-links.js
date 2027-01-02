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
